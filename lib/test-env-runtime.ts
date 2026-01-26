#!/usr/bin/env tsx

/**
 * Runtime Environment Variables Test
 *
 * This script tests that environment variables are properly loaded
 * at runtime by making actual API calls to endpoints that use them.
 *
 * Usage: npx tsx lib/test-env-runtime.ts
 */

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface TestResult {
  name: string;
  endpoint: string;
  envVar: string;
  status: 'pass' | 'fail' | 'skip';
  message: string;
}

const results: TestResult[] = [];

async function testDatabaseConnection(): Promise<TestResult> {
  try {
    const { client } = await import('../lib/db/drizzle');

    // Try to query the database
    const result = await client`SELECT 1 as test`;

    if (result && result.length > 0 && result[0]?.test === 1) {
      return {
        name: 'Database Connection',
        endpoint: 'lib/db/drizzle.ts',
        envVar: 'POSTGRES_URL',
        status: 'pass',
        message: 'Successfully connected to database and executed query',
      };
    }

    return {
      name: 'Database Connection',
      endpoint: 'lib/db/drizzle.ts',
      envVar: 'POSTGRES_URL',
      status: 'fail',
      message: 'Database query returned unexpected result',
    };
  } catch (error) {
    return {
      name: 'Database Connection',
      endpoint: 'lib/db/drizzle.ts',
      envVar: 'POSTGRES_URL',
      status: 'fail',
      message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

async function testStripeConfiguration(): Promise<TestResult> {
  try {
    const stripeModule = await import('../lib/payments/stripe');

    // Check if Stripe is configured
    const stripe = stripeModule.stripe;

    if (!stripe) {
      return {
        name: 'Stripe Configuration',
        endpoint: 'lib/payments/stripe.ts',
        envVar: 'STRIPE_SECRET_KEY',
        status: 'fail',
        message: 'Stripe is not configured',
      };
    }

    // Verify Stripe is working by making a simple API call
    // This confirms the API key is valid and properly loaded
    try {
      const accountResponse = await stripe.accounts.retrieve();
      // Stripe v15+ returns Response<Account>, need to access data
      const account = (accountResponse as any).data || accountResponse;
      const livemode = account.livemode;

      // livemode will be false for test keys, true for live keys, or undefined in some cases
      // If livemode is not true, we're in test mode (which is correct for development)
      const isTestMode = !livemode || livemode === false;

      if (isTestMode) {
        return {
          name: 'Stripe Configuration',
          endpoint: 'lib/payments/stripe.ts',
          envVar: 'STRIPE_SECRET_KEY',
          status: 'pass',
          message: `Stripe configured successfully with test key (Account: ${(account as any).id || 'unknown'})`,
        };
      }

      return {
        name: 'Stripe Configuration',
        endpoint: 'lib/payments/stripe.ts',
        envVar: 'STRIPE_SECRET_KEY',
        status: 'fail',
        message: 'Stripe is configured with live key (should use test key)',
      };
    } catch (stripeError) {
      return {
        name: 'Stripe Configuration',
        endpoint: 'lib/payments/stripe.ts',
        envVar: 'STRIPE_SECRET_KEY',
        status: 'fail',
        message: `Stripe API call failed: ${stripeError instanceof Error ? stripeError.message : 'Unknown error'}`,
      };
    }
  } catch (error) {
    return {
      name: 'Stripe Configuration',
      endpoint: 'lib/payments/stripe.ts',
      envVar: 'STRIPE_SECRET_KEY',
      status: 'fail',
      message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

async function testAuthSecret(): Promise<TestResult> {
  try {
    // Import the auth session module to verify AUTH_SECRET is loaded
    await import('../lib/auth/session');

    const secret = process.env.AUTH_SECRET;

    if (!secret) {
      return {
        name: 'Auth Secret',
        endpoint: 'lib/auth/session.ts',
        envVar: 'AUTH_SECRET',
        status: 'fail',
        message: 'AUTH_SECRET is not set',
      };
    }

    if (secret.length < 32) {
      return {
        name: 'Auth Secret',
        endpoint: 'lib/auth/session.ts',
        envVar: 'AUTH_SECRET',
        status: 'fail',
        message: `AUTH_SECRET is too short (${secret.length} chars, minimum 32)`,
      };
    }

    return {
      name: 'Auth Secret',
      endpoint: 'lib/auth/session.ts',
      envVar: 'AUTH_SECRET',
      status: 'pass',
      message: `AUTH_SECRET is properly configured (${secret.length} chars)`,
    };
  } catch (error) {
    return {
      name: 'Auth Secret',
      endpoint: 'lib/auth/session.ts',
      envVar: 'AUTH_SECRET',
      status: 'fail',
      message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

async function testWebhookSecret(): Promise<TestResult> {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return {
        name: 'Stripe Webhook Secret',
        endpoint: 'app/api/stripe/webhook/route.ts',
        envVar: 'STRIPE_WEBHOOK_SECRET',
        status: 'fail',
        message: 'STRIPE_WEBHOOK_SECRET is not set',
      };
    }

    if (!webhookSecret.startsWith('whsec_')) {
      return {
        name: 'Stripe Webhook Secret',
        endpoint: 'app/api/stripe/webhook/route.ts',
        envVar: 'STRIPE_WEBHOOK_SECRET',
        status: 'fail',
        message: 'STRIPE_WEBHOOK_SECRET has invalid format (should start with whsec_)',
      };
    }

    return {
      name: 'Stripe Webhook Secret',
      endpoint: 'app/api/stripe/webhook/route.ts',
      envVar: 'STRIPE_WEBHOOK_SECRET',
      status: 'pass',
      message: `STRIPE_WEBHOOK_SECRET is properly configured (${webhookSecret.length} chars)`,
    };
  } catch (error) {
    return {
      name: 'Stripe Webhook Secret',
      endpoint: 'app/api/stripe/webhook/route.ts',
      envVar: 'STRIPE_WEBHOOK_SECRET',
      status: 'fail',
      message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

async function testBaseUrl(): Promise<TestResult> {
  try {
    const baseUrl = process.env.BASE_URL;

    if (!baseUrl) {
      return {
        name: 'Base URL',
        endpoint: 'lib/payments/stripe.ts',
        envVar: 'BASE_URL',
        status: 'fail',
        message: 'BASE_URL is not set',
      };
    }

    try {
      new URL(baseUrl);
      return {
        name: 'Base URL',
        endpoint: 'lib/payments/stripe.ts',
        envVar: 'BASE_URL',
        status: 'pass',
        message: `BASE_URL is properly configured: ${baseUrl}`,
      };
    } catch {
      return {
        name: 'Base URL',
        endpoint: 'lib/payments/stripe.ts',
        envVar: 'BASE_URL',
        status: 'fail',
        message: `BASE_URL has invalid format: ${baseUrl}`,
      };
    }
  } catch (error) {
    return {
      name: 'Base URL',
      endpoint: 'lib/payments/stripe.ts',
      envVar: 'BASE_URL',
      status: 'fail',
      message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

async function main() {
  console.log('🧪 Runtime Environment Variables Test\n');
  console.log('=' .repeat(70));

  // Test database connection
  console.log('\n📦 Testing Database Connection (POSTGRES_URL)\n');
  const dbResult = await testDatabaseConnection();
  results.push(dbResult);
  const icon = dbResult.status === 'pass' ? '✅' : '❌';
  console.log(`${icon} ${dbResult.message}\n`);

  // Test Stripe configuration
  console.log('💳 Testing Stripe Configuration (STRIPE_SECRET_KEY)\n');
  const stripeResult = await testStripeConfiguration();
  results.push(stripeResult);
  const stripeIcon = stripeResult.status === 'pass' ? '✅' : '❌';
  console.log(`${stripeIcon} ${stripeResult.message}\n`);

  // Test Auth secret
  console.log('🔐 Testing Auth Secret (AUTH_SECRET)\n');
  const authResult = await testAuthSecret();
  results.push(authResult);
  const authIcon = authResult.status === 'pass' ? '✅' : '❌';
  console.log(`${authIcon} ${authResult.message}\n`);

  // Test Webhook secret
  console.log('🔗 Testing Stripe Webhook Secret (STRIPE_WEBHOOK_SECRET)\n');
  const webhookResult = await testWebhookSecret();
  results.push(webhookResult);
  const webhookIcon = webhookResult.status === 'pass' ? '✅' : '❌';
  console.log(`${webhookIcon} ${webhookResult.message}\n`);

  // Test Base URL
  console.log('🌐 Testing Base URL (BASE_URL)\n');
  const baseUrlResult = await testBaseUrl();
  results.push(baseUrlResult);
  const urlIcon = baseUrlResult.status === 'pass' ? '✅' : '❌';
  console.log(`${urlIcon} ${baseUrlResult.message}\n`);

  console.log('=' .repeat(70));

  // Summary
  console.log('\n📊 Test Summary\n');
  results.forEach((result) => {
    const icon = result.status === 'pass' ? '✅' : result.status === 'fail' ? '❌' : '⏭️ ';
    const status = result.status.toUpperCase().padEnd(6);
    console.log(`${icon} ${result.name.padEnd(30)} ${status.padEnd(8)} ${result.envVar}`);
  });

  console.log('\n' + '='.repeat(70));

  const passed = results.filter((r) => r.status === 'pass').length;
  const total = results.length;
  const percentage = ((passed / total) * 100).toFixed(1);

  console.log(`\n📊 Results: ${passed}/${total} environment variables working (${percentage}%)\n`);

  if (passed === total) {
    console.log('✅ All environment variables are properly configured and working!\n');
    console.log('✅ Feature #3: Environment variables loaded correctly - VERIFIED\n');
  } else {
    console.log('❌ Some environment variables are not working correctly.\n');
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error running tests:', error);
  process.exit(1);
});
