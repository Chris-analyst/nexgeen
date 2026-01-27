import { db } from './lib/db/drizzle';
import { users, programs } from './lib/db/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestData() {
  try {
    const email = 'admin-feature-33-test@example.com';
    const password = 'Test1234!';

    // Delete existing admin if any
    console.log('Checking for existing admin...');
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      console.log('Admin already exists, deleting...');
      await db.delete(users).where(eq(users.email, email));
    }

    // Create admin user
    console.log('Creating test admin user...');
    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name: 'Feature 33 Test Admin',
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('✅ Created admin:', admin[0].id);

    // Delete existing test programs
    console.log('Deleting existing test programs...');
    await db.delete(programs).where(eq(programs.title, 'Feature 33 Test Program - TO DELETE'));

    // Create a test program to delete
    console.log('Creating test program...');
    const program = await db.insert(programs).values({
      title: 'Feature 33 Test Program - TO DELETE',
      description: 'This program is for testing admin delete confirmation',
      price: 99,
      duration: '4 weeks',
      level: 'beginner',
    }).returning();

    console.log('✅ Created test program:', program[0].id);
    console.log('\n=== TEST DATA CREATED ===');
    console.log(`Admin Email: ${email}`);
    console.log(`Admin Password: ${password}`);
    console.log(`Program ID: ${program[0].id}`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestData();
