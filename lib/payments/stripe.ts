import Stripe from 'stripe';
import { getUser } from '@/lib/db/queries';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-04-30.basil'
});

// Team-based payment functions removed for NexGeen training platform
// The platform uses direct program enrollment instead of team subscriptions
// TODO: Implement program-based checkout and payment handling

export async function createCheckoutSession({
  team,
  priceId
}: {
  team: any;
  priceId: string;
}) {
  const user = await getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  // TODO: Implement program checkout session creation
  throw new Error('Checkout session not implemented for program-based payments');
}

export async function createCustomerPortalSession(team: any) {
  // TODO: Implement customer portal for program payments
  throw new Error('Customer portal not implemented for program-based payments');
}

export async function handleSubscriptionChange(
  subscription: Stripe.Subscription
) {
  // TODO: Implement webhook handler for program subscriptions
  console.log('Subscription change webhook received:', subscription.id);
}

export async function getStripePrices() {
  const prices = await stripe.prices.list({
    expand: ['data.product'],
    active: true,
    type: 'recurring'
  });

  return prices.data.map((price) => ({
    id: price.id,
    productId:
      typeof price.product === 'string' ? price.product : price.product.id,
    unitAmount: price.unit_amount,
    currency: price.currency,
    interval: price.recurring?.interval,
    trialPeriodDays: price.recurring?.trial_period_days
  }));
}

export async function getStripeProducts() {
  const products = await stripe.products.list({
    active: true,
    expand: ['data.default_price']
  });

  return products.data.map((product) => ({
    id: product.id,
    name: product.name,
    description: product.description,
    defaultPriceId:
      typeof product.default_price === 'string'
        ? product.default_price
        : product.default_price?.id
  }));
}
