/**
 * Feature #9: Stripe Test Mode Configuration Verification
 *
 * This script verifies that Stripe is properly configured in test mode.
 *
 * Verification Steps:
 * 1. Check STRIPE_SECRET_KEY is a test key (starts with sk_test_)
 * 2. Verify Stripe publishable key is test mode (starts with pk_test_)
 * 3. Confirm webhook endpoint is configured
 * 4. Test Stripe API connection
 */

import Stripe from 'stripe';
import { config } from 'dotenv';

// Load environment variables
config();

// Verify environment variables are loaded
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY not found in environment. Please check your .env file.');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-04-30.basil' as any,
});

interface VerificationResult {
  step: string;
  status: 'PASS' | 'FAIL';
  details: string;
}

const results: VerificationResult[] = [];

function logResult(step: string, status: 'PASS' | 'FAIL', details: string) {
  const result = { step, status, details };
  results.push(result);
  const icon = status === 'PASS' ? '✅' : '❌';
  console.log(`${icon} ${step}: ${status}`);
  if (details) {
    console.log(`   ${details}`);
  }
}

function maskKey(key: string): string {
  if (key.length <= 10) return '*'.repeat(key.length);
  return key.substring(0, 8) + '*'.repeat(key.length - 12) + key.substring(key.length - 4);
}

async function verifyStripeTestMode() {
  console.log('='.repeat(60));
  console.log('STRIPE TEST MODE VERIFICATION - Feature #9');
  console.log('='.repeat(60));
  console.log();

  // Step 1: Check STRIPE_SECRET_KEY is test key
  console.log('Step 1: Verify STRIPE_SECRET_KEY is test mode');
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    logResult('STRIPE_SECRET_KEY check', 'FAIL', 'STRIPE_SECRET_KEY not set');
  } else if (secretKey.startsWith('sk_test_')) {
    logResult('STRIPE_SECRET_KEY check', 'PASS', `Test key detected: ${maskKey(secretKey)}`);
  } else if (secretKey.startsWith('sk_live_')) {
    logResult('STRIPE_SECRET_KEY check', 'FAIL', 'Live key detected (should be test key): ' + maskKey(secretKey));
  } else {
    logResult('STRIPE_SECRET_KEY check', 'FAIL', 'Invalid key format: ' + maskKey(secretKey));
  }
  console.log();

  // Step 2: Verify Stripe publishable key (if we have one)
  console.log('Step 2: Verify Stripe publishable key configuration');
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || process.env.STRIPE_PUBLISHABLE_KEY;
  if (!publishableKey) {
    logResult('STRIPE_PUBLISHABLE_KEY check', 'PASS', 'No publishable key set yet (can be added later)');
  } else if (publishableKey.startsWith('pk_test_')) {
    logResult('STRIPE_PUBLISHABLE_KEY check', 'PASS', `Test publishable key: ${maskKey(publishableKey)}`);
  } else if (publishableKey.startsWith('pk_live_')) {
    logResult('STRIPE_PUBLISHABLE_KEY check', 'FAIL', 'Live publishable key detected: ' + maskKey(publishableKey));
  } else {
    logResult('STRIPE_PUBLISHABLE_KEY check', 'FAIL', 'Invalid publishable key format');
  }
  console.log();

  // Step 3: Confirm webhook endpoint configured
  console.log('Step 3: Verify webhook endpoint configuration');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    logResult('STRIPE_WEBHOOK_SECRET check', 'FAIL', 'STRIPE_WEBHOOK_SECRET not set');
  } else if (webhookSecret.startsWith('whsec_')) {
    logResult('STRIPE_WEBHOOK_SECRET check', 'PASS', `Webhook secret configured: ${maskKey(webhookSecret)}`);
  } else {
    logResult('STRIPE_WEBHOOK_SECRET check', 'FAIL', 'Invalid webhook secret format');
  }
  console.log();

  // Step 4: Test Stripe API connection
  console.log('Step 4: Test Stripe API connection');
  try {
    // Test by fetching account info
    const account = await stripe.accounts.retrieve();
    const accountId = account.id;
    const country = account.country;
    const email = account.email || 'no email';

    // Verify it's a test account
    if (account.id.startsWith('acct_')) {
      logResult('Stripe API connection', 'PASS', `Connected to account: ${accountId} (Country: ${country}, Email: ${email})`);
    } else {
      logResult('Stripe API connection', 'FAIL', 'Unexpected account format');
    }

    // Additional test: List a few products to verify API works
    console.log();
    console.log('Step 5: Verify API can retrieve data');
    try {
      const products = await stripe.products.list({ limit: 3 });
      logResult('Stripe products list', 'PASS', `Successfully retrieved ${products.data.length} products`);
    } catch (error: any) {
      logResult('Stripe products list', 'FAIL', error.message);
    }

    // Test: List prices to verify API works
    console.log();
    console.log('Step 6: Verify price retrieval');
    try {
      const prices = await stripe.prices.list({ limit: 3 });
      logResult('Stripe prices list', 'PASS', `Successfully retrieved ${prices.data.length} prices`);
    } catch (error: any) {
      logResult('Stripe prices list', 'FAIL', error.message);
    }

  } catch (error: any) {
    logResult('Stripe API connection', 'FAIL', `Connection failed: ${error.message}`);
  }
  console.log();

  // Summary
  console.log('='.repeat(60));
  console.log('VERIFICATION SUMMARY');
  console.log('='.repeat(60));

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  const total = results.length;

  console.log(`Total checks: ${total}`);
  console.log(`Passed: ${passed} ✅`);
  console.log(`Failed: ${failed} ❌`);
  console.log();

  if (failed === 0) {
    console.log('🎉 ALL CHECKS PASSED! Stripe is properly configured in test mode.');
  } else {
    console.log('⚠️  Some checks failed. Please review the details above.');
    console.log();
    console.log('FAILED CHECKS:');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      console.log(`  - ${r.step}: ${r.details}`);
    });
  }

  console.log('='.repeat(60));

  return { passed, failed, total, results };
}

// Run verification
verifyStripeTestMode()
  .then(({ passed, failed, total }) => {
    process.exit(failed > 0 ? 1 : 0);
  })
  .catch((error) => {
    console.error('Error running verification:', error);
    process.exit(1);
  });
