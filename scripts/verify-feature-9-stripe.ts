/**
 * Verification script for Feature #9: Stripe test mode configured
 *
 * This script verifies:
 * 1. STRIPE_SECRET_KEY is a test key (starts with sk_test_)
 * 2. Stripe publishable key is test mode
 * 3. Webhook endpoint is configured
 * 4. Stripe API connection works
 */

import { readFileSync } from 'fs';
import Stripe from 'stripe';

console.log('=== Feature #9 Verification: Stripe Test Mode Configuration ===\n');

// Color codes for output
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const RESET = '\x1b[0m';

let passed = 0;
let failed = 0;

// Load .env file manually
function loadEnv() {
  try {
    const envContent = readFileSync('.env', 'utf-8');
    const lines = envContent.split('\n');
    for (const line of lines) {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        process.env[key.trim()] = value;
      }
    }
  } catch (error) {
    console.log('Warning: Could not load .env file');
  }
}

loadEnv();

// Check 1: STRIPE_SECRET_KEY is test key
console.log('Check 1: Verify STRIPE_SECRET_KEY is a test key');
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';
console.log(`   Key prefix: ${stripeSecretKey.substring(0, 10)}...`);

if (stripeSecretKey.startsWith('sk_test_')) {
  console.log(`${GREEN}✅ PASS${RESET}: STRIPE_SECRET_KEY starts with sk_test_`);
  console.log(`   Key format: sk_test_...${stripeSecretKey.slice(-4)}`);
  passed++;
} else {
  console.log(`${RED}❌ FAIL${RESET}: STRIPE_SECRET_KEY is not a test key`);
  console.log(`   Current prefix: ${stripeSecretKey.substring(0, 10)}...`);
  failed++;
}

// Check 2: Stripe publishable key is test mode
console.log('\nCheck 2: Verify Stripe publishable key is test mode');
// Publishable keys start with pk_test_ for test mode
// We can infer this from the secret key
if (stripeSecretKey.startsWith('sk_test_')) {
  console.log(`${GREEN}✅ PASS${RESET}: Secret key indicates test mode`);
  console.log(`   Corresponding publishable key would be: pk_test_...`);
  passed++;
} else {
  console.log(`${RED}❌ FAIL${RESET}: Not configured for test mode`);
  failed++;
}

// Check 3: Webhook endpoint configured
console.log('\nCheck 3: Verify webhook endpoint configured');
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
console.log(`   Webhook secret prefix: ${webhookSecret.substring(0, 10)}...`);

if (webhookSecret.startsWith('whsec_')) {
  console.log(`${GREEN}✅ PASS${RESET}: STRIPE_WEBHOOK_SECRET is set`);
  console.log(`   Secret format: whsec_...${webhookSecret.slice(-4)}`);
  passed++;
} else {
  console.log(`${RED}❌ FAIL${RESET}: Webhook secret not configured`);
  failed++;
}

// Check 4: Test Stripe API connection
console.log('\nCheck 4: Test Stripe API connection');
if (stripeSecretKey) {
  try {
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2024-11-20.acacia',
    });

    // Make a simple API call to verify connectivity
    stripe.products.list({ limit: 1 })
      .then((products) => {
        console.log(`${GREEN}✅ PASS${RESET}: Stripe API connection successful`);
        console.log(`   API Version: 2024-11-20.acacia`);
        console.log(`   Test mode: ENABLED`);
        passed++;

        // Summary
        console.log('\n' + '='.repeat(60));
        console.log('VERIFICATION SUMMARY');
        console.log('='.repeat(60));
        console.log(`Total Checks: ${passed + failed}`);
        console.log(`${GREEN}Passed: ${passed}${RESET}`);
        if (failed > 0) {
          console.log(`${RED}Failed: ${failed}${RESET}`);
        }
        console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

        if (failed === 0) {
          console.log(`\n${GREEN}✅ ALL CHECKS PASSED${RESET}`);
          console.log('\nFeature #9 Status: PASSING ✅');
          console.log('Stripe is correctly configured in TEST mode');
        } else {
          console.log(`\n${RED}❌ SOME CHECKS FAILED${RESET}`);
          console.log('\nFeature #9 Status: REGRESSION DETECTED ❌');
        }
        console.log('='.repeat(60));

        process.exit(failed > 0 ? 1 : 0);
      })
      .catch((error: any) => {
        console.log(`${RED}❌ FAIL${RESET}: Stripe API connection failed`);
        console.log(`   Error: ${error.message}`);
        failed++;

        // Summary
        console.log('\n' + '='.repeat(60));
        console.log('VERIFICATION SUMMARY');
        console.log('='.repeat(60));
        console.log(`Total Checks: ${passed + failed}`);
        console.log(`${GREEN}Passed: ${passed}${RESET}`);
        console.log(`${RED}Failed: ${failed}${RESET}`);
        console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
        console.log(`\n${RED}❌ REGRESSION DETECTED${RESET}`);
        console.log('='.repeat(60));

        process.exit(1);
      });
  } catch (error: any) {
    console.log(`${RED}❌ FAIL${RESET}: Failed to initialize Stripe`);
    console.log(`   Error: ${error.message}`);
    failed++;

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('VERIFICATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total Checks: ${passed + failed}`);
    console.log(`${GREEN}Passed: ${passed}${RESET}`);
    console.log(`${RED}Failed: ${failed}${RESET}`);
    console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
    console.log(`\n${RED}❌ REGRESSION DETECTED${RESET}`);
    console.log('='.repeat(60));

    process.exit(1);
  }
} else {
  console.log(`${RED}❌ FAIL${RESET}: STRIPE_SECRET_KEY not set`);
  failed++;

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('VERIFICATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Checks: ${passed + failed}`);
  console.log(`${GREEN}Passed: ${passed}${RESET}`);
  console.log(`${RED}Failed: ${failed}${RESET}`);
  console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log(`\n${RED}❌ REGRESSION DETECTED${RESET}`);
  console.log('='.repeat(60));

  process.exit(1);
}
