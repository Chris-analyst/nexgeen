import { z } from 'zod';

// Copy the validation logic from the API route
const urlSchema = z.string().url('Invalid URL format').nullable().optional();

function validateUrls(data: any): true | string {
  const urlFields = ['portfolioUrl', 'githubUrl', 'linkedinUrl'];

  for (const field of urlFields) {
    const value = data[field];
    if (value && value !== '') {
      try {
        // Zod URL validation
        urlSchema.parse(value);
      } catch (error) {
        if (error instanceof z.ZodError) {
          const urlError = error.errors.find(e => e.path.length === 0);
          if (urlError) {
            return urlError.message;
          }
        }
        return 'Invalid URL format';
      }
    }
  }

  return true;
}

console.log('=== Feature #191 Regression Test: URL Field Validation ===\n');

// Test 1: Invalid URL should be rejected
console.log('Test 1: Invalid URL "invalid-url"');
const result1 = validateUrls({ portfolioUrl: 'invalid-url' });
if (result1 === 'Invalid URL format') {
  console.log('✅ PASS: Invalid URL correctly rejected with "Invalid URL format"\n');
} else {
  console.log('❌ FAIL: Expected "Invalid URL format", got:', result1, '\n');
}

// Test 2: Valid URL should be accepted
console.log('Test 2: Valid URL "https://valid.com"');
const result2 = validateUrls({ portfolioUrl: 'https://valid.com' });
if (result2 === true) {
  console.log('✅ PASS: Valid URL accepted\n');
} else {
  console.log('❌ FAIL: Expected true, got:', result2, '\n');
}

// Test 3: Invalid URL with wrong protocol
console.log('Test 3: Invalid URL "htp://missing-protocol"');
const result3 = validateUrls({ githubUrl: 'htp://missing-protocol' });
if (result3 === 'Invalid URL format') {
  console.log('✅ PASS: Invalid URL (wrong protocol) correctly rejected\n');
} else {
  console.log('❌ FAIL: Expected "Invalid URL format", got:', result3, '\n');
}

// Test 4: Empty URL should be accepted (optional field)
console.log('Test 4: Empty URL (should be accepted as optional field)');
const result4 = validateUrls({ linkedinUrl: '' });
if (result4 === true) {
  console.log('✅ PASS: Empty URL accepted (optional field)\n');
} else {
  console.log('❌ FAIL: Expected true, got:', result4, '\n');
}

// Test 5: Null URL should be accepted
console.log('Test 5: Null URL (should be accepted as optional field)');
const result5 = validateUrls({ portfolioUrl: null });
if (result5 === true) {
  console.log('✅ PASS: Null URL accepted (optional field)\n');
} else {
  console.log('❌ FAIL: Expected true, got:', result5, '\n');
}

// Test 6: Multiple valid URLs
console.log('Test 6: Multiple valid URLs');
const result6 = validateUrls({
  portfolioUrl: 'https://portfolio.com',
  githubUrl: 'https://github.com/user',
  linkedinUrl: 'https://linkedin.com/in/user'
});
if (result6 === true) {
  console.log('✅ PASS: Multiple valid URLs accepted\n');
} else {
  console.log('❌ FAIL: Expected true, got:', result6, '\n');
}

// Test 7: Mix of valid and invalid
console.log('Test 7: Mix of valid and invalid URLs');
const result7 = validateUrls({
  portfolioUrl: 'https://valid.com',
  githubUrl: 'invalid-url'
});
if (result7 === 'Invalid URL format') {
  console.log('✅ PASS: Mixed URLs rejected (one invalid)\n');
} else {
  console.log('❌ FAIL: Expected "Invalid URL format", got:', result7, '\n');
}

// Test 8: URL without protocol
console.log('Test 8: URL without protocol "www.example.com"');
const result8 = validateUrls({ portfolioUrl: 'www.example.com' });
if (result8 === 'Invalid URL format') {
  console.log('✅ PASS: URL without protocol correctly rejected\n');
} else {
  console.log('❌ FAIL: Expected "Invalid URL format", got:', result8, '\n');
}

// Test 9: URL with spaces
console.log('Test 9: URL with spaces "https://example .com"');
const result9 = validateUrls({ portfolioUrl: 'https://example .com' });
if (result9 === 'Invalid URL format') {
  console.log('✅ PASS: URL with spaces correctly rejected\n');
} else {
  console.log('❌ FAIL: Expected "Invalid URL format", got:', result9, '\n');
}

// Test 10: Valid URL with query params
console.log('Test 10: Valid URL with query params');
const result10 = validateUrls({ portfolioUrl: 'https://example.com?param=value' });
if (result10 === true) {
  console.log('✅ PASS: Valid URL with query params accepted\n');
} else {
  console.log('❌ FAIL: Expected true, got:', result10, '\n');
}

console.log('=== Feature #191 Regression Test Complete ===');
