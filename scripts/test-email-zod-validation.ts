import { z } from 'zod';

// Simulate the signUpSchema from actions.ts
const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100).optional()
});

// Test cases from Feature #187
const testCases = [
  { email: 'invalid-email', password: 'password123', name: 'Test User' },
  { email: 'test@', password: 'password123', name: 'Test User' },
  { email: 'valid@email.com', password: 'password123', name: 'Test User' }
];

console.log('=== Zod Email Validation Test ===\n');

testCases.forEach((testCase, index) => {
  console.log(`Test ${index + 1}: Email = "${testCase.email}"`);
  const result = signUpSchema.safeParse(testCase);

  if (result.success) {
    console.log('  ✅ PASS: Valid email');
  } else {
    const emailError = result.error.errors.find(err => err.path[0] === 'email');
    if (emailError) {
      console.log(`  ❌ FAIL: ${emailError.message}`);
    } else {
      console.log(`  ❌ FAIL: ${result.error.errors[0].message}`);
    }
  }
  console.log('');
});
