/**
 * Create admin user for Feature #115 testing
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
  const email = 'feature115-admin@test.com';
  const password = 'testpass123';
  const name = 'Feature 115 Test Admin';

  console.log('Creating admin user for Feature #115 testing...');
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);

  // First check if user already exists
  const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existingUser.length > 0) {
    console.log('User already exists, deleting...');
    await db.delete(users).where(eq(users.email, email));
  }

  // Create user
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await db.insert(users).values({
    email,
    passwordHash: hashedPassword,
    name,
    role: 'admin',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();

  console.log('✅ Admin user created successfully!');
  console.log(`User ID: ${newUser[0].id}`);
  console.log(`Email: ${newUser[0].email}`);
  console.log(`Role: ${newUser[0].role}`);
}

createAdminUser();
