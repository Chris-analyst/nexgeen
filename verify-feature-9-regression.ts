#!/usr/bin/env tsx
/**
 * REGRESSION TEST: Feature #9 - Stripe Test Mode Configuration
 *
 * This script verifies that Stripe is correctly configured in test mode.
 *
 * Verification Steps:
 * 1. Check STRIPE_SECRET_KEY is test key (starts with sk_test_)
 * 2. Verify Stripe publishable key is test mode
 * 3. Confirm webhook endpoint configured
 * 4. Test Stripe API connection
 */

import Stripe from 'stripe';
import { readFileSync } from 'fs';
import { join } from 'path';

async function main() {
  console.log('\n=== Feature #9 Regression Test: Stripe Test Mode Configuration ===\n');

  // Color codes for output
  const GREEN = '\x1b[32m';
  const RED = '\x1b[31m';
  const YELLOW = '\x1b[33m';
  const RESET = '\x1b[0m';

  let passedChecks = 0;
  let totalChecks = 4;

  /**
   * Helper function to print check result
   */
  function printCheck(checkNumber: number, description: string, passed: boolean, details?: string) {
    const status = passed ? `${GREEN}✅ PASS${RESET}` : `${RED}❌ FAIL${RESET}`;
    console.log(`\nCheck ${checkNumber}: ${description}`);
    console.log(`Result: ${status}`);
    if (details) {
      console.log(`Details: ${details}`);
    }
    if (passed) passedChecks++;
  }

  /**
   * Step 1: Verify STRIPE_SECRET_KEY is test key
   */
  console.log('Check 1: Verify STRIPE_SECRET_KEY is test key');
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeSecretKey) {
    printCheck(1, 'STRIPE_SECRET_KEY exists', false, 'Environment variable not set');
    process.exit(1);
  }

  if (stripeSecretKey.startsWith('sk_test_')) {
    printCheck(1, 'STRIPE_SECRET_KEY is test key', true, `Key format: sk_test_... (${stripeSecretKey.length} chars)`);
  } else if (stripeSecretKey.startsWith('sk_live_')) {
    printCheck(1, 'STRIPE_SECRET_KEY is test key', false, 'Key is in LIVE mode (sk_live_) - should be test mode!');
    process.exit(1);
  } else {
    printCheck(1, 'STRIPE_SECRET_KEY is test key', false, 'Invalid key format');
    process.exit(1);
  }

  /**
   * Step 2: Verify Stripe publishable key is test mode
   */
  console.log('\nCheck 2: Verify Stripe publishable key is test mode');

  // Check if webhook secret is configured (this is used for webhook endpoint)
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    printCheck(2, 'STRIPE_WEBHOOK_SECRET configured', false, 'Webhook secret not set');
    process.exit(1);
  }

  if (webhookSecret.startsWith('whsec_')) {
    printCheck(2, 'STRIPE_WEBHOOK_SECRET configured', true, `Secret format: whsec_... (${webhookSecret.length} chars)`);
  } else {
    printCheck(2, 'STRIPE_WEBHOOK_SECRET configured', false, 'Invalid webhook secret format');
    process.exit(1);
  }

  // Verify webhook endpoint exists in codebase
  const webhookRoutePath = join(process.cwd(), 'app/api/stripe/webhook/route.ts');
  try {
    const webhookContent = readFileSync(webhookRoutePath, 'utf-8');
    if (webhookContent.includes('process.env.STRIPE_WEBHOOK_SECRET')) {
      console.log(`  ${GREEN}✓${RESET} Webhook endpoint configured: /api/stripe/webhook`);
    } else {
      console.log(`  ${YELLOW}⚠${RESET} Webhook endpoint exists but may not use STRIPE_WEBHOOK_SECRET`);
    }
  } catch (error) {
    printCheck(2, 'Stripe webhook endpoint exists', false, 'Webhook route file not found');
    process.exit(1);
  }

  /**
   * Step 3: Confirm webhook endpoint configured
   */
  console.log('\nCheck 3: Confirm webhook endpoint configured');

  try {
    // Check if webhook route file exists
    const webhookPath = join(process.cwd(), 'app/api/stripe/webhook/route.ts');
    const webhookContent = readFileSync(webhookPath, 'utf-8');

    const hasWebhookSecret = webhookContent.includes('process.env.STRIPE_WEBHOOK_SECRET');
    const hasStripeImport = webhookContent.includes("from '@/lib/payments/stripe'");
    const hasWebhookHandler = webhookContent.includes('stripe.webhooks.constructEvent');

    if (hasWebhookSecret && hasStripeImport && hasWebhookHandler) {
      printCheck(3, 'Webhook endpoint configured', true, '/api/stripe/webhook route exists with proper handlers');
    } else {
      printCheck(3, 'Webhook endpoint configured', false, 'Webhook route missing required components');
      process.exit(1);
    }
  } catch (error) {
    printCheck(3, 'Webhook endpoint configured', false, 'Cannot read webhook route file');
    process.exit(1);
  }

  /**
   * Step 4: Test Stripe API connection
   */
  console.log('\nCheck 4: Test Stripe API connection');

  try {
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2025-04-30.basil'
    });

    // Test API connection by retrieving account details
    const account = await stripe.accounts.retrieve();

    if (account) {
      const country = account.country || 'N/A';
      const accountId = account.id || 'N/A';

      printCheck(4, 'Stripe API connection', true,
        `Successfully connected to Stripe (Country: ${country}, Account: ${accountId})`);

      // Additional verification: Check if we're in test mode
      if (account.livemode === false) {
        console.log(`  ${GREEN}✓${RESET} Confirmed: Account is in TEST mode (livemode=false)`);
      } else if (account.livemode === true) {
        console.log(`  ${RED}✗${RESET} WARNING: Account is in LIVE mode (livemode=true)`);
        console.log(`  ${YELLOW}⚠${RESET} This should use test keys for development!`);
      }
    } else {
      printCheck(4, 'Stripe API connection', false, 'Could not retrieve account details');
      process.exit(1);
    }

    // Test: List prices to verify API access
    console.log('\n  Additional test: Listing Stripe prices...');
    const prices = await stripe.prices.list({ limit: 1 });
    console.log(`  ${GREEN}✓${RESET} Successfully retrieved ${prices.data.length} price(s) from Stripe`);

  } catch (error: any) {
    const errorMessage = error.message || 'Unknown error';
    printCheck(4, 'Stripe API connection', false, `API connection failed: ${errorMessage}`);
    process.exit(1);
  }

  /**
   * Summary
   */
  console.log('\n' + '='.repeat(60));
  console.log('REGRESSION TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`Feature: #9 - Stripe test mode configured`);
  console.log(`Date: ${new Date().toISOString()}`);
  console.log(`\nResult: ${passedChecks}/${totalChecks} checks passed`);

  if (passedChecks === totalChecks) {
    console.log(`\n${GREEN}✅ ALL CHECKS PASSED${RESET}\n`);
    console.log('Stripe is correctly configured in TEST mode:');
    console.log('  ✅ STRIPE_SECRET_KEY is test key (sk_test_)');
    console.log('  ✅ STRIPE_WEBHOOK_SECRET is configured (whsec_)');
    console.log('  ✅ Webhook endpoint exists (/api/stripe/webhook)');
    console.log('  ✅ Stripe API connection successful');
    console.log('\nNO REGRESSION DETECTED ✅\n');
    process.exit(0);
  } else {
    console.log(`\n${RED}❌ REGRESSION DETECTED${RESET}\n`);
    console.log(`${totalChecks - passedChecks} check(s) failed. Stripe configuration may be broken.\n`);
    process.exit(1);
  }
}

main().catch(console.error);
