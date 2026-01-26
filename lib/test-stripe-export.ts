#!/usr/bin/env tsx

import dotenv from 'dotenv';
dotenv.config();

async function testStripe() {
  try {
    // Just import the stripe export
    const stripeModule = await import('../lib/payments/stripe');
    const stripe = stripeModule.stripe;

    console.log('Stripe object type:', typeof stripe);
    console.log('Stripe configured:', !!stripe);

    // Try to call a Stripe method to see if it works
    try {
      const accountResponse = await stripe.accounts.retrieve();
      const account = (accountResponse as any).data || accountResponse;
      console.log('✅ Stripe API call successful!');
      console.log('Account ID:', account.id);
    } catch (error) {
      console.log('❌ Stripe API call failed:', error);
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

testStripe();
