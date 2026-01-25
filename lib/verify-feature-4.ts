#!/usr/bin/env tsx

/**
 * Feature #4 Verification Script
 * Next.js App Router structure initialized
 *
 * This script verifies:
 * 1. app/ directory exists
 * 2. layout.tsx exists
 * 3. page.tsx exists
 * 4. Routes are properly structured
 */

import fs from 'fs';
import path from 'path';

const APP_DIR = path.join(process.cwd(), 'app');

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function test(name: string, testFn: () => boolean, details: string) {
  const passed = testFn();
  results.push({ name, passed, details });
  console.log(`${passed ? '✅' : '❌'} ${name}`);
  if (!passed) {
    console.log(`   ${details}`);
  }
  return passed;
}

console.log('='.repeat(60));
console.log('Feature #4 Verification: Next.js App Router Structure');
console.log('='.repeat(60));
console.log();

// Test 1: Check app/ directory exists
test(
  'app/ directory exists',
  () => fs.existsSync(APP_DIR),
  `Directory not found at: ${APP_DIR}`
);

// Test 2: Verify layout.tsx exists
const layoutPath = path.join(APP_DIR, 'layout.tsx');
test(
  'Root layout.tsx exists',
  () => fs.existsSync(layoutPath),
  `File not found at: ${layoutPath}`
);

// Test 3: Verify page.tsx exists
const pagePath = path.join(APP_DIR, 'page.tsx');
test(
  'Root page.tsx exists',
  () => fs.existsSync(pagePath),
  `File not found at: ${pagePath}`
);

// Test 4: Check layout.tsx has proper structure
let layoutContent = '';
test(
  'layout.tsx has proper structure',
  () => {
    layoutContent = fs.readFileSync(layoutPath, 'utf-8');
    return (
      layoutContent.includes('export default function RootLayout') &&
      layoutContent.includes('<html') &&
      layoutContent.includes('<body') &&
      layoutContent.includes('children')
    );
  },
  'Missing required App Router layout structure'
);

// Test 5: Check page.tsx has proper structure
let pageContent = '';
test(
  'page.tsx has proper structure',
  () => {
    pageContent = fs.readFileSync(pagePath, 'utf-8');
    return (
      pageContent.includes('export default function') &&
      (pageContent.includes('HomePage') || pageContent.includes('Page'))
    );
  },
  'Missing proper page component structure'
);

// Test 6: Check for route groups
const routeGroups = ['(dashboard)', '(login)'];
test(
  'Route groups exist',
  () => {
    return routeGroups.some(group => {
      const groupPath = path.join(APP_DIR, group);
      return fs.existsSync(groupPath);
    });
  },
  `No route groups found. Expected: ${routeGroups.join(', ')}`
);

// Test 7: Check for API routes
const apiPath = path.join(APP_DIR, 'api');
test(
  'API routes directory exists',
  () => fs.existsSync(apiPath),
  `API directory not found at: ${apiPath}`
);

// Test 8: Verify nested layouts exist
const dashboardLayoutPath = path.join(APP_DIR, '(dashboard)', 'layout.tsx');
test(
  'Dashboard layout.tsx exists',
  () => fs.existsSync(dashboardLayoutPath),
  `File not found at: ${dashboardLayoutPath}`
);

// Test 9: Verify nested pages exist
const dashboardPagePath = path.join(APP_DIR, '(dashboard)', 'dashboard', 'page.tsx');
test(
  'Dashboard page.tsx exists',
  () => fs.existsSync(dashboardPagePath),
  `File not found at: ${dashboardPagePath}`
);

// Test 10: Check for proper route structure
test(
  'Routes follow App Router conventions',
  () => {
    const files = fs.readdirSync(APP_DIR, { withFileTypes: true });
    const hasValidStructure = files.some(f =>
      f.isFile() && (f.name === 'layout.tsx' || f.name === 'page.tsx' || f.name === 'not-found.tsx')
    );
    return hasValidStructure;
  },
  'Root directory should contain layout.tsx, page.tsx, or not-found.tsx'
);

// Summary
console.log();
console.log('='.repeat(60));
const passed = results.filter(r => r.passed).length;
const total = results.length;
console.log(`Results: ${passed}/${total} tests passed`);
console.log('='.repeat(60));

if (passed === total) {
  console.log('✅ Feature #4 VERIFIED: App Router structure is correct');
  process.exit(0);
} else {
  console.log('❌ Feature #4 FAILED: Some tests did not pass');
  process.exit(1);
}
