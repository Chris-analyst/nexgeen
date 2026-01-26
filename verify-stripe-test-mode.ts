import Stripe from 'stripe';
import { config } from 'dotenv';

// Load environment variables
config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

console.log('=== STRIPE TEST MODE VERIFICATION ===\n');

async function verifyStripe() {
  // 1. Verify account details
  try {
    const account = await stripe.accounts.retrieve();
    console.log('✓ Stripe Account ID:', account.id);
    console.log('✓ Account Country:', account.country);
    console.log('✓ Livemode:', account.livemode ? 'LIVE (PRODUCTION)' : 'TEST MODE');

    if (account.livemode) {
      console.error('\n✗ ERROR: Using LIVE keys in test environment!');
      process.exit(1);
    }
  } catch (error: any) {
    console.error('✗ Error retrieving account:', error.message);
    process.exit(1);
  }

  // 2. Test API connection by listing prices
  try {
    const prices = await stripe.prices.list({ limit: 1 });
    console.log('\n✓ Price listing: Successfully retrieved', prices.data.length, 'price');
  } catch (error: any) {
    console.error('✗ Error listing prices:', error.message);
    process.exit(1);
  }

  // 3. Verify webhook secret is configured
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('\n✗ ERROR: STRIPE_WEBHOOK_SECRET not configured');
    process.exit(1);
  }
  console.log('\n✓ Webhook secret configured');

  console.log('\n=== ALL CHECKS PASSED ✅ ===');
}

verifyStripe().catch(console.error);
