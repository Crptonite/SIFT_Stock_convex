import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";
import Stripe from "stripe";

import { api } from "@/convex/_generated/api";

function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }

  return new Stripe(secretKey);
}

function getWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured.");
  }

  return secret;
}

function getConvexClient() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured.");
  }

  return new ConvexHttpClient(url);
}

function asAmount(value: number | null | undefined) {
  return typeof value === "number" ? value / 100 : 0;
}

function asUnixMs(value: number | null | undefined) {
  return typeof value === "number" ? value * 1000 : undefined;
}

export async function POST(request: Request) {
  try {
    const stripe = getStripe();
    const webhookSecret = getWebhookSecret();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json({ error: "Missing Stripe signature header." }, { status: 400 });
    }

    const payload = await request.text();
    const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    const convex = getConvexClient();

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const clerkId = session.metadata?.clerkUserId;
      const purpose = session.metadata?.purpose;

      if (!clerkId) {
        return NextResponse.json({ received: true, skipped: "Missing clerkUserId metadata." });
      }

      if (purpose === "account_deposit") {
        await convex.mutation(api.billing.applyDepositSettlement, {
          clerkId,
          stripeCheckoutSessionId: session.id,
          stripePaymentIntentId:
            typeof session.payment_intent === "string" ? session.payment_intent : undefined,
          amount: asAmount(session.amount_total),
          currency: session.currency ?? "usd",
          status: "settled"
        });
      }

      if (purpose === "plan_upgrade") {
        await convex.mutation(api.billing.applySubscriptionCheckout, {
          clerkId,
          stripeCheckoutSessionId: session.id,
          stripeCustomerId:
            typeof session.customer === "string" ? session.customer : "",
          stripeSubscriptionId:
            typeof session.subscription === "string" ? session.subscription : "",
          stripeInvoiceId:
            typeof session.invoice === "string" ? session.invoice : undefined,
          stripePaymentIntentId:
            typeof session.payment_intent === "string" ? session.payment_intent : undefined,
          amount: asAmount(session.amount_total),
          currency: session.currency ?? "usd",
          plan: session.metadata?.plan === "enterprise" ? "enterprise" : "pro",
          status: "active",
          currentPeriodEnd: undefined
        });
      }
    }

    if (event.type === "customer.subscription.updated") {
      const subscription = event.data.object as Stripe.Subscription;
      const clerkId = subscription.metadata?.clerkUserId;

      if (clerkId) {
        await convex.mutation(api.billing.syncSubscriptionStatus, {
          clerkId,
          stripeCustomerId:
            typeof subscription.customer === "string" ? subscription.customer : "",
          stripeSubscriptionId: subscription.id,
          plan: subscription.metadata?.plan === "enterprise" ? "enterprise" : "pro",
          status: subscription.status,
          currentPeriodEnd: asUnixMs(subscription.current_period_end ?? null)
        });
      }
    }

    if (event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      const invoiceParent = (invoice as { parent?: { subscription_details?: { metadata?: Record<string, string> } } }).parent;
      const clerkId = invoiceParent?.subscription_details?.metadata?.clerkUserId ?? invoice.lines.data[0]?.metadata?.clerkUserId;

      if (clerkId && invoice.subscription && typeof invoice.subscription === "string") {
        await convex.mutation(api.billing.syncSubscriptionStatus, {
          clerkId,
          stripeCustomerId:
            typeof invoice.customer === "string" ? invoice.customer : "",
          stripeSubscriptionId: invoice.subscription,
          plan: invoice.lines.data[0]?.metadata?.plan === "enterprise" ? "enterprise" : "pro",
          status: "past_due",
          currentPeriodEnd: undefined
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Webhook handling failed." },
      { status: 500 }
    );
  }
}
