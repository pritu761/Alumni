import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import stripe, { isStripeConfigured } from "@/lib/stripe-server";

const paymentIntentSchema = z.object({
  amount: z.coerce.number().int().min(100, "Minimum amount is $1.00").max(10000000),
  currency: z.enum(["usd", "eur", "gbp", "inr"]).default("usd"),
});

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if ("response" in auth) return auth.response;

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured in this environment." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = paymentIntentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment amount" },
        { status: 400 }
      );
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      automatic_payment_methods: { enabled: true },
      metadata: { userId: String(auth.session.userId) },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Stripe payment intent error:", error);
    return NextResponse.json({ error: "Unable to initialize payment" }, { status: 400 });
  }
}
