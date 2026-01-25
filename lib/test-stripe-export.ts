#!/usr/bin/env tsx

import dotenv from 'dotenv';
dotenv.config();

async function testStripe() {
  try {
    // Just import the stripe export
    const stripeModule = await import('../lib/payments/stripe.ts');
    const stripe = stripeModule.stripe;

    console.log('Stripe _api type:', typeof stripe._api);
    console.log('Stripe _api keys:', Object.keys(stripe._api));

    // Try to get the auth
    console.log('_api.auth:', stripe._api.auth);
    console.log('_api.auth type:', typeof stripe._api.auth);
    console.log('_api.auth keys:', stripe._api.auth ? Object.keys(stripe._api.auth) : 'null');

    // Check for the key
    if (stripe._api.auth && typeof stripe._api.auth === 'object') {
      console.log('auth.apiKey:', stripe._api.auth.apiKey);
      console.log('auth.key:', (stripe._api.auth as any).key);
    }

    // Try to call a Stripe method to see if it works
    try {
      const account = await stripe.accounts.retrieve();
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
