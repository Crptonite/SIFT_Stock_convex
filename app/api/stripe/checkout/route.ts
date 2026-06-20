import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Stripe from "stripe";

function getStripe() {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeSecretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }

  return new Stripe(stripeSecretKey);
}

export async function POST(request: Request) {
  const { userId } = await auth();
  const body = await request.json().catch(() => null);
  const origin = request.headers.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const priceIds: Record<string, string | undefined> = {
    pro: process.env.STRIPE_PRICE_PRO,
    enterprise: process.env.STRIPE_PRICE_ENTERPRISE
  };

  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to start Stripe checkout." }, { status: 401 });
  }

  try {
    const stripe = getStripe();

    if (body?.type === "deposit") {
      const amount = Number(body.amount);

      if (!Number.isFinite(amount) || amount < 10) {
        return NextResponse.json({ error: "Deposit amount must be at least 10." }, { status: 400 });
      }

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        success_url: `${origin}/portfolio?deposit=success`,
        cancel_url: `${origin}/settings?deposit=cancelled`,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: "SIFT Account Deposit"
              },
              unit_amount: Math.round(amount * 100)
            },
            quantity: 1
          }
        ],
        metadata: {
          purpose: "account_deposit",
          clerkUserId: userId
        }
      });

      return NextResponse.json({ url: session.url });
    }

    if (body?.type === "plan") {
      const plan = String(body.plan ?? "");
      const priceId = priceIds[plan];

      if (!priceId) {
        return NextResponse.json(
          {
            error:
              plan === "pro" || plan === "enterprise"
                ? `Stripe price is not configured for the ${plan} plan. Add the matching STRIPE_PRICE_${plan.toUpperCase()} value to your server env.`
                : "Invalid plan."
          },
          { status: 400 }
        );
      }

      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        success_url: `${origin}/billing?plan=success`,
        cancel_url: `${origin}/billing?plan=cancelled`,
        subscription_data: {
          metadata: {
            clerkUserId: userId,
            plan
          }
        },
        line_items: [
          {
            price: priceId,
            quantity: 1
          }
        ],
        metadata: {
          purpose: "plan_upgrade",
          plan,
          clerkUserId: userId
        }
      });

      return NextResponse.json({ url: session.url });
    }

    return NextResponse.json({ error: "Unsupported checkout request." }, { status: 400 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("STRIPE_SECRET_KEY")) {
      return NextResponse.json(
        {
          error:
            "Stripe is not configured yet. Add STRIPE_SECRET_KEY to .env.local and restart the dev server."
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create checkout session." },
      { status: 500 }
    );
  }
}
