import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestStudent() {
  const email = 'feature69-test@nexgeen.test';
  const password = 'Test1234!';
  const name = 'Feature 69 Test Student';

  console.log('Creating test student for Feature #69 testing...\n');

  // Check if user already exists
  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });

  if (existing) {
    console.log('✓ Test student already exists:', {
      id: existing.id,
      email: existing.email,
      name: existing.name,
      role: existing.role,
    });
    console.log(`\nLogin credentials:`);
    console.log(`  Email: ${email}`);
    console.log(`  Password: ${password}`);
    process.exit(0);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // Create user
  const [newUser] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name,
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log('✓ Created test student:', {
    id: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
  });
  console.log(`\nLogin credentials:`);
  console.log(`  Email: ${email}`);
  console.log(`  Password: ${password}`);

  process.exit(0);
}

createTestStudent().catch(console.error);
