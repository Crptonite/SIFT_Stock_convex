import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import Stripe from "stripe";

const http = httpRouter();

http.route({
  path: "/stripe-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const signature = request.headers.get("stripe-signature");
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!signature || !webhookSecret || !secretKey) {
      return new Response("Missing Stripe configuration.", { status: 400 });
    }

    const stripe = new Stripe(secretKey);
    const payload = await request.text();

    let event: Stripe.Event;
    try {
      event = await stripe.webhooks.constructEventAsync(payload, signature, webhookSecret);
    } catch (err) {
      return new Response(`Signature verification failed: ${(err as Error).message}`, { status: 400 });
    }


    if (event.type !== "checkout.session.completed") {
      return new Response(null, { status: 200 });
    }

    const session = event.data.object as Stripe.Checkout.Session;
    // Metadata key must match what /api/stripe/checkout writes: clerkUserId + purpose
    const purpose = session.metadata?.purpose;
    const clerkUserId = session.metadata?.clerkUserId;

    if (!clerkUserId) {
      return new Response("Missing clerkUserId in session metadata.", { status: 400 });
    }

    if (purpose === "account_deposit") {
      const amount = typeof session.amount_total === "number" ? session.amount_total / 100 : 0;
      if (amount <= 0) {
        return new Response("Invalid funding amount.", { status: 400 });
      }
      await ctx.runMutation(internal.billing.addFunds, {
        clerkId: clerkUserId,
        amount,
        checkoutSessionId: session.id
      });
    } else if (purpose === "plan_upgrade") {
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 1 });
      const priceId = lineItems.data[0]?.price?.id;
      if (!priceId) {
        return new Response("No price id found on session.", { status: 400 });
      }
      await ctx.runMutation(internal.billing.changePlan, { clerkId: clerkUserId, priceId });
    }

    return new Response(null, { status: 200 });
  })
});

export default http;
