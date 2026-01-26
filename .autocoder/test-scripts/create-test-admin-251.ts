import { db } from './lib/db/drizzle.js';
import { users } from './lib/db/schema.js';
import bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'admin-251-test@nexgeen.test';
  const password = 'Admin1234!';

  console.log('Creating test admin user for Feature #251...\n');

  // Check if user exists
  const existing = await db.select().from(users).where((u) => u.email === email);

  if (existing.length > 0) {
    console.log('✅ User already exists, updating role to admin');
    await db.update(users)
      .set({ role: 'admin' })
      .where((u) => u.email === email);
  } else {
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = await db.insert(users).values({
      email,
      passwordHash,
      name: 'Feature 251 Test Admin',
      role: 'admin',
    }).returning();

    console.log('✅ Created test admin user');
  }

  console.log('\n=== Test Admin Credentials ===');
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log('\nUse these to login and test CSV import feature');

  process.exit(0);
}

createTestAdmin().catch(console.error);
