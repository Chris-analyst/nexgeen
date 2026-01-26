#!/usr/bin/env tsx

/**
 * Debug script to check what sanitizeUrlParam returns for different lengths
 */

import { sanitizeUrlParam } from './lib/security/url-validation';

console.log('Testing sanitizeUrlParam function:');
console.log();

const test500 = 'a'.repeat(500);
const result500 = sanitizeUrlParam(test500);
console.log(`500 chars: length=${test500.length}, result=${result500 ? `"${result500.substring(0, 20)}..." (length=${result500.length})` : 'null'}`);

const test501 = 'a'.repeat(501);
const result501 = sanitizeUrlParam(test501);
console.log(`501 chars: length=${test501.length}, result=${result501 ? `"${result501.substring(0, 20)}..." (length=${result501.length})` : 'null'}`);

const test1000 = 'a'.repeat(1000);
const result1000 = sanitizeUrlParam(test1000);
console.log(`1000 chars: length=${test1000.length}, result=${result1000 ? `"${result1000.substring(0, 20)}..." (length=${result1000.length})` : 'null'}`);

console.log();
console.log('Expected behavior:');
console.log('  • 500 chars should return the string (accepted)');
console.log('  • 501+ chars should return null (rejected)');
