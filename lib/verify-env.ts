#!/usr/bin/env tsx

/**
 * Environment Variables Verification Script
 *
 * This script verifies that all required environment variables are:
 * 1. Defined in the .env file
 * 2. Properly formatted (valid URLs, non-empty strings, etc.)
 * 3. Accessible at runtime
 *
 * Usage: npx tsx lib/verify-env.ts
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

interface EnvVarSpec {
  name: string;
  required: boolean;
  description: string;
  validator?: (value: string) => boolean;
}

const ENV_VARS: EnvVarSpec[] = [
  {
    name: 'POSTGRES_URL',
    required: true,
    description: 'PostgreSQL database connection string',
    validator: (value) => {
      try {
        const url = new URL(value);
        return url.protocol === 'postgres:' || url.protocol === 'postgresql:';
      } catch {
        return false;
      }
    },
  },
  {
    name: 'AUTH_SECRET',
    required: true,
    description: 'JWT secret key for authentication (min 32 chars)',
    validator: (value) => value.length >= 32,
  },
  {
    name: 'STRIPE_SECRET_KEY',
    required: true,
    description: 'Stripe API secret key (starts with sk_test_ or sk_live_)',
    validator: (value) => value.startsWith('sk_test_') || value.startsWith('sk_live_'),
  },
  {
    name: 'STRIPE_WEBHOOK_SECRET',
    required: true,
    description: 'Stripe webhook secret (starts with whsec_)',
    validator: (value) => value.startsWith('whsec_'),
  },
  {
    name: 'BASE_URL',
    required: true,
    description: 'Base URL for the application',
    validator: (value) => {
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    },
  },
];

function validateEnvVar(spec: EnvVarSpec): { valid: boolean; error?: string } {
  const value = process.env[spec.name];

  // Check if variable exists
  if (!value) {
    return {
      valid: false,
      error: spec.required
        ? `Missing required environment variable: ${spec.name}`
        : `Optional environment variable not set: ${spec.name}`,
    };
  }

  // Check if variable is empty
  if (value.trim() === '') {
    return {
      valid: false,
      error: `Environment variable is empty: ${spec.name}`,
    };
  }

  // Run custom validator if provided
  if (spec.validator) {
    if (!spec.validator(value)) {
      return {
        valid: false,
        error: `Environment variable has invalid format: ${spec.name}`,
      };
    }
  }

  return { valid: true };
}

function maskSensitive(value: string, name: string): string {
  // Mask sensitive values for logging
  if (name.includes('SECRET') || name.includes('KEY') || name.includes('PASSWORD')) {
    if (value.length <= 10) {
      return '*'.repeat(value.length);
    }
    return value.substring(0, 8) + '...' + value.substring(value.length - 4);
  }
  if (name.includes('URL')) {
    try {
      const url = new URL(value);
      // Mask password in URL
      if (url.password) {
        url.password = '****';
      }
      return url.toString();
    } catch {
      return value;
    }
  }
  return value;
}

function main() {
  console.log('🔍 Environment Variables Verification\n');
  console.log('=' .repeat(60));

  let allValid = true;
  const results: { name: string; valid: boolean; value: string; error?: string }[] = [];

  for (const spec of ENV_VARS) {
    const { valid, error } = validateEnvVar(spec);
    const value = process.env[spec.name] || '';

    results.push({
      name: spec.name,
      valid,
      value: maskSensitive(value, spec.name),
      error,
    });

    if (!valid) {
      allValid = false;
    }
  }

  // Display results
  console.log('\n📋 Results:\n');

  for (const result of results) {
    const icon = result.valid ? '✅' : '❌';
    const status = result.valid ? 'PASS' : 'FAIL';
    const value = result.value ? `"${result.value}"` : '(not set)';

    console.log(`${icon} ${result.name.padEnd(25)} ${status.padEnd(6)} ${value}`);

    if (result.error) {
      console.log(`   └─ ${result.error}`);
    }

    const spec = ENV_VARS.find((s) => s.name === result.name);
    if (spec) {
      console.log(`   └─ ${spec.description}`);
    }

    console.log();
  }

  console.log('=' .repeat(60));

  // Summary
  const passedCount = results.filter((r) => r.valid).length;
  const totalCount = results.length;
  const percentage = ((passedCount / totalCount) * 100).toFixed(1);

  console.log(`\n📊 Summary: ${passedCount}/${totalCount} variables valid (${percentage}%)\n`);

  if (allValid) {
    console.log('✅ All environment variables are properly configured!\n');
    console.log('Next steps:');
    console.log('  - Run database migrations: npx tsx lib/db/migrate.ts');
    console.log('  - Start development server: pnpm dev\n');
  } else {
    console.log('❌ Some environment variables are missing or invalid.\n');
    console.log('Action required:');
    console.log('  1. Check your .env file');
    console.log('  2. Ensure all required variables are set');
    console.log('  3. Compare with .env.example for reference\n');
  }

  process.exit(allValid ? 0 : 1);
}

main();
