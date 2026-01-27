import { db } from './lib/db/drizzle';
import { users, passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

async function createExpiredTokenTest() {
  const testEmail = `test-expiry-ui-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  const [user] = await db.insert(users).values({
    email: testEmail,
    passwordHash: testPassword,
    name: 'Test UI Expiry User',
    role: 'student',
  }).returning();

  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() - 1000); // Already expired

  await db.insert(passwordResetTokens).values({
    token,
    userId: user.id,
    expiresAt,
  });

  console.log('========================================');
  console.log('TEST DATA CREATED FOR FEATURE #25');
  console.log('========================================');
  console.log('Email:', testEmail);
  console.log('Password:', testPassword);
  console.log('User ID:', user.id);
  console.log('');
  console.log('Expired Token:', token);
  console.log('Expires At:', expiresAt.toISOString());
  console.log('');
  console.log('TEST URL:');
  console.log(`http://localhost:3000/auth/reset-password/confirm?token=${token}`);
  console.log('');
  console.log('CLEANUP COMMAND:');
  console.log(`echo "await db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, '${token}')); await db.delete(users).where(eq(users.id, '${user.id}'));" | npx tsx`);
}

createExpiredTokenTest();
