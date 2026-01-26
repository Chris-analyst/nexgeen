/**
 * Create test admin user for Feature #173 verification
 */

import { hash } from 'bcryptjs';

async function createTestAdmin() {
  const { db } = await import('./lib/db/drizzle');
  const { users } = await import('./lib/db/schema');
  const { eq } = await import('drizzle-orm');

  const email = 'test_admin_173@example.com';
  const password = 'TestAdmin123';
  const hashedPassword = await hash(password, 10);

  try {
    // Check if user exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      console.log('✅ Test admin already exists:', email);
      console.log('   Password:', password);
      return;
    }

    // Create new admin
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        passwordHash: hashedPassword,
        name: 'Test Admin 173',
        role: 'admin',
        emailVerified: true,
      })
      .returning();

    console.log('✅ Test admin created successfully!');
    console.log('   Email:', email);
    console.log('   Password:', password);
    console.log('   User ID:', newUser.id);
    console.log('');
    console.log('Use these credentials to login for Feature #173 verification');
  } catch (error) {
    console.error('❌ Failed to create test admin:', error);
    throw error;
  }
}

createTestAdmin()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
