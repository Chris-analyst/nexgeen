/**
 * Test that sanitizeUrlParam correctly blocks XSS patterns
 */

import { sanitizeUrlParam } from './lib/security/url-validation';

console.log('Testing sanitizeUrlParam function...\n');

const testCases = [
  { input: '<script>alert("xss")</script>', expected: 'Should be blocked (null)' },
  { input: 'javascript:alert(1)', expected: 'Should be blocked (null)' },
  { input: 'onerror=alert(1)', expected: 'Should be blocked (null)' },
  { input: 'C++', expected: 'Should be allowed' },
  { input: 'C#', expected: 'Should be allowed' },
  { input: 'node.js', expected: 'Should be allowed' },
  { input: '.NET', expected: 'Should be allowed' },
  { input: '"react"', expected: 'Should be allowed' },
  { input: "normal skill", expected: 'Should be allowed' },
];

console.log('='.repeat(60));

for (const testCase of testCases) {
  const result = sanitizeUrlParam(testCase.input);
  const status = result === null ? '❌ BLOCKED' : '✅ ALLOWED';
  console.log(`\nInput: ${testCase.input}`);
  console.log(`Result: ${result || '(null)'}`);
  console.log(`Status: ${status}`);
  console.log(`Expected: ${testCase.expected}`);
}

console.log('\n' + '='.repeat(60));
