import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'feature412@test.com';
  const password = 'Test1234!';

  console.log('Creating test admin user for Feature #412...');

  // Check if user exists
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    console.log('User already exists, updating password...');
    const passwordHash = await bcrypt.hash(password, 10);
    await db
      .update(users)
      .set({ passwordHash, role: 'admin' })
      .where(eq(users.email, email));
    console.log(`✓ Updated user: ${email}`);
    console.log(`  Password: ${password}`);
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.insert(users).values({
      email,
      passwordHash,
      name: 'Feature 412 Test Admin',
      role: 'admin',
      emailVerified: true,
    });
    console.log(`✓ Created user: ${email}`);
    console.log(`  Password: ${password}`);
  }

  console.log('\nYou can now sign in at: http://localhost:3000/sign-in');
}

createTestAdmin()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
