import { logVerificationEmail } from '../lib/auth/email-verification';

console.log('\n=== Testing Email Verification Token Redaction ===\n');

const sampleToken = 'eyJhbGciOiJIUzI1NiJ9.eyJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJ1c2VySWQiOiJhYmMxMjMiLCJ0eXBlIjoiZW1haWxfdmVyaWZpY2F0aW9uIiwiaWF0IjoxNjYwMDAwMDAwLCJleHAiOjE2NjA4NjQwMH0.VERY_LONG_SECRET_SIGNATURE_THAT_SHOULD_BE_REDACTED_IN_LOGS_FOR_SECURITY';
const verificationUrl = `http://localhost:3000/auth/verify-email?token=${sampleToken}`;

logVerificationEmail('test@example.com', verificationUrl);
