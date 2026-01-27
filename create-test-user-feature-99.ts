/**
 * Create a test user for Feature #99: File upload error for oversized file
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = 'test_file_upload_99@example.com';
  const password = 'TestPass123';

  // Check if user already exists
  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email)
  });

  if (existing) {
    console.log('✅ Test user already exists:', email);
    console.log('   User ID:', existing.id);
    return { id: existing.id, email, password };
  }

  // Create new user
  const hashedPassword = await hash(password, 10);
  const newUser = await db.insert(users).values({
    email,
    passwordHash: hashedPassword,
    name: 'File Upload Test User'
  }).returning();

  console.log('✅ Created test user for Feature #99');
  console.log('   Email:', email);
  console.log('   Password:', password);
  console.log('   User ID:', newUser[0].id);

  return { id: newUser[0].id, email, password };
}

createTestUser().catch(console.error);
