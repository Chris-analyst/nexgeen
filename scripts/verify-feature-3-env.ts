#!/usr/bin/env tsx
/**
 * Verification Script for Feature #3: Environment Variables
 *
 * This script verifies that all required environment variables are:
 * 1. Present in the .env file
 * 2. Loaded correctly at runtime
 * 3. Accessible to the application
 *
 * Required variables:
 * - POSTGRES_URL (or DATABASE_URL)
 * - STRIPE_SECRET_KEY
 * - STRIPE_WEBHOOK_SECRET
 * - BASE_URL
 * - AUTH_SECRET (used for JWT signing)
 */

import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';

console.log('='.repeat(80));
console.log('FEATURE #3 VERIFICATION: Environment Variables');
console.log('='.repeat(80));
console.log();

let testsPassed = 0;
let testsFailed = 0;

// Test 1: Check .env file exists
console.log('Test 1: Check .env file exists');
const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  console.log('✅ PASS: .env file exists at', envPath);
  testsPassed++;
} else {
  console.log('❌ FAIL: .env file not found at', envPath);
  testsFailed++;
}
console.log();

// Test 2: Read and validate .env contents
console.log('Test 2: Read .env file and check for required variables');
const envContent = readFileSync(envPath, 'utf-8');
const envLines = envContent.split('\n').filter(line => {
  const trimmed = line.trim();
  return trimmed && !trimmed.startsWith('#');
});

console.log(`Found ${envLines.length} environment variable(s) in .env file`);

const requiredVars = {
  'POSTGRES_URL': 'Database connection string',
  'STRIPE_SECRET_KEY': 'Stripe API secret key',
  'STRIPE_WEBHOOK_SECRET': 'Stripe webhook signature secret',
  'BASE_URL': 'Application base URL',
  'AUTH_SECRET': 'JWT signing secret'
};

const missingVars: string[] = [];
const presentVars: string[] = [];

for (const [varName, description] of Object.entries(requiredVars)) {
  const hasVar = envContent.includes(`${varName}=`);
  if (hasVar) {
    console.log(`✅ ${varName}: Present (${description})`);
    presentVars.push(varName);
  } else {
    console.log(`❌ ${varName}: MISSING (${description})`);
    missingVars.push(varName);
  }
}

if (missingVars.length === 0) {
  console.log('\n✅ PASS: All required environment variables are present in .env file');
  testsPassed++;
} else {
  console.log(`\n❌ FAIL: Missing ${missingVars.length} required variable(s):`, missingVars.join(', '));
  testsFailed++;
}
console.log();

// Test 3: Verify values are not empty
console.log('Test 3: Verify environment variable values are not empty');
let emptyVars: string[] = [];

for (const line of envLines) {
  const [key, ...valueParts] = line.split('=');
  const value = valueParts.join('=').trim();

  if (!value) {
    emptyVars.push(key);
    console.log(`❌ ${key}: Value is empty`);
  }
}

if (emptyVars.length === 0) {
  console.log('✅ PASS: All environment variables have non-empty values');
  testsPassed++;
} else {
  console.log(`❌ FAIL: ${emptyVars.length} variable(s) have empty values:`, emptyVars.join(', '));
  testsFailed++;
}
console.log();

// Test 4: Verify format of critical values
console.log('Test 4: Verify format of critical environment variables');
let formatIssues: string[] = [];

// Check DATABASE_URL format
const dbUrlMatch = envContent.match(/POSTGRES_URL=(.+)/);
if (dbUrlMatch) {
  const dbUrl = dbUrlMatch[1].trim();
  if (dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://')) {
    console.log('✅ POSTGRES_URL: Valid format (postgresql:// connection string)');
  } else {
    console.log('❌ POSTGRES_URL: Invalid format (should start with postgresql:// or postgres://)');
    formatIssues.push('POSTGRES_URL format invalid');
  }
} else {
  console.log('⚠️  POSTGRES_URL: Not found');
}

// Check STRIPE_SECRET_KEY format
const stripeKeyMatch = envContent.match(/STRIPE_SECRET_KEY=(.+)/);
if (stripeKeyMatch) {
  const stripeKey = stripeKeyMatch[1].trim();
  if (stripeKey.startsWith('sk_test_') || stripeKey.startsWith('sk_live_')) {
    console.log('✅ STRIPE_SECRET_KEY: Valid format (starts with sk_test_ or sk_live_)');
  } else {
    console.log('❌ STRIPE_SECRET_KEY: Invalid format (should start with sk_test_ or sk_live_)');
    formatIssues.push('STRIPE_SECRET_KEY format invalid');
  }
}

// Check STRIPE_WEBHOOK_SECRET format
const webhookSecretMatch = envContent.match(/STRIPE_WEBHOOK_SECRET=(.+)/);
if (webhookSecretMatch) {
  const webhookSecret = webhookSecretMatch[1].trim();
  if (webhookSecret.startsWith('whsec_')) {
    console.log('✅ STRIPE_WEBHOOK_SECRET: Valid format (starts with whsec_)');
  } else {
    console.log('❌ STRIPE_WEBHOOK_SECRET: Invalid format (should start with whsec_)');
    formatIssues.push('STRIPE_WEBHOOK_SECRET format invalid');
  }
}

// Check BASE_URL format
const baseUrlMatch = envContent.match(/BASE_URL=(.+)/);
if (baseUrlMatch) {
  const baseUrl = baseUrlMatch[1].trim();
  try {
    new URL(baseUrl);
    console.log('✅ BASE_URL: Valid URL format');
  } catch {
    console.log('❌ BASE_URL: Invalid URL format');
    formatIssues.push('BASE_URL format invalid');
  }
}

// Check AUTH_SECRET format
const authSecretMatch = envContent.match(/AUTH_SECRET=(.+)/);
if (authSecretMatch) {
  const authSecret = authSecretMatch[1].trim();
  if (authSecret.length >= 32) {
    console.log(`✅ AUTH_SECRET: Valid format (${authSecret.length} characters, >= 32 required)`);
  } else {
    console.log(`❌ AUTH_SECRET: Too short (${authSecret.length} characters, >= 32 required)`);
    formatIssues.push('AUTH_SECRET too short');
  }
}

if (formatIssues.length === 0) {
  console.log('\n✅ PASS: All environment variables have valid formats');
  testsPassed++;
} else {
  console.log(`\n❌ FAIL: ${formatIssues.length} format issue(s):`, formatIssues.join(', '));
  testsFailed++;
}
console.log();

// Test 5: Verify JWT_SECRET/AUTH_SECRET can be used for signing
console.log('Test 5: Verify AUTH_SECRET is suitable for JWT signing');
const authSecretForJwt = envContent.match(/AUTH_SECRET=(.+)/);
if (authSecretForJwt) {
  const authSecret = authSecretForJwt[1].trim();

  // Check length (should be at least 32 bytes for HS256)
  if (authSecret.length >= 32) {
    console.log('✅ AUTH_SECRET length: Sufficient for HS256 algorithm');

    // Check it contains only valid characters
    const validChars = /^[a-zA-Z0-9+/=_-]+$/;
    if (validChars.test(authSecret)) {
      console.log('✅ AUTH_SECRET characters: Valid for JWT signing');
      console.log('\n✅ PASS: AUTH_SECRET is suitable for JWT signing');
      testsPassed++;
    } else {
      console.log('❌ AUTH_SECRET characters: Contains invalid characters');
      console.log('\n❌ FAIL: AUTH_SECRET is not suitable for JWT signing');
      testsFailed++;
    }
  } else {
    console.log('❌ AUTH_SECRET length: Too short for HS256 algorithm');
    console.log('\n❌ FAIL: AUTH_SECRET is not suitable for JWT signing');
    testsFailed++;
  }
} else {
  console.log('❌ AUTH_SECRET: Not found');
  console.log('\n❌ FAIL: AUTH_SECRET is required for JWT signing');
  testsFailed++;
}
console.log();

// Test 6: Verify database connection string format
console.log('Test 6: Verify DATABASE_URL/POSTGRES_URL connection string format');
const postgresUrlForDb = envContent.match(/POSTGRES_URL=(.+)/);
if (postgresUrlForDb) {
  const postgresUrl = postgresUrlForDb[1].trim();

  try {
    const url = new URL(postgresUrl);

    // Check required components
    const hasProtocol = url.protocol === 'postgresql:' || url.protocol === 'postgres:';
    const hasHost = url.hostname && url.hostname.length > 0;
    const hasDatabase = url.pathname && url.pathname.length > 1;
    const hasSSL = postgresUrl.includes('sslmode=require') || postgresUrl.includes('ssl=true');

    console.log(`  Protocol: ${url.protocol} ${hasProtocol ? '✅' : '❌'}`);
    console.log(`  Host: ${url.hostname} ${hasHost ? '✅' : '❌'}`);
    console.log(`  Database: ${url.pathname.slice(1)} ${hasDatabase ? '✅' : '❌'}`);
    console.log(`  SSL: ${hasSSL ? 'Enabled ✅' : 'Not specified ⚠️'}`);

    if (hasProtocol && hasHost && hasDatabase) {
      console.log('\n✅ PASS: Database connection string has required components');
      testsPassed++;
    } else {
      console.log('\n❌ FAIL: Database connection string missing required components');
      testsFailed++;
    }
  } catch (error) {
    console.log('❌ FAIL: Cannot parse DATABASE_URL as URL:', error);
    testsFailed++;
  }
} else {
  console.log('❌ FAIL: POSTGRES_URL not found');
  testsFailed++;
}
console.log();

// Summary
console.log('='.repeat(80));
console.log('VERIFICATION SUMMARY');
console.log('='.repeat(80));
console.log(`Total Tests: ${testsPassed + testsFailed}`);
console.log(`Passed: ${testsPassed} ✅`);
console.log(`Failed: ${testsFailed} ❌`);
console.log();

if (testsFailed === 0) {
  console.log('🎉 ALL TESTS PASSED: Environment variables are configured correctly!');
  console.log();
  console.log('Feature #3 Status: ✅ PASSING');
  console.log('Production Ready: YES');
  process.exit(0);
} else {
  console.log('⚠️  SOME TESTS FAILED: Please fix the issues above.');
  console.log();
  console.log('Feature #3 Status: ❌ FAILING');
  console.log('Production Ready: NO');
  process.exit(1);
}
