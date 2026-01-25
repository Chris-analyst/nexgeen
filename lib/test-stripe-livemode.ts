#!/usr/bin/env tsx

import dotenv from 'dotenv';
dotenv.config();

async function testStripe() {
  try {
    const stripeModule = await import('../lib/payments/stripe.ts');
    const stripe = stripeModule.stripe;

    const account = await stripe.accounts.retrieve();
    console.log('Account ID:', account.id);
    console.log('Account livemode:', account.livemode);
    console.log('Test mode:', !account.livemode);
  } catch (error) {
    console.error('Error:', error);
  }
}

testStripe();
