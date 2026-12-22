import Stripe from "stripe";

const stripeKey = process.env.STRIPE_SECRET_KEY;

export function isStripeConfigured(): boolean {
  return Boolean(stripeKey && stripeKey.startsWith("sk_") && !stripeKey.includes("dummy"));
}

const stripe = new Stripe(
  isStripeConfigured() ? stripeKey! : "sk_test_dummy_build_key_123456789"
);

export default stripe;
export const getStripeServer = () => stripe;
