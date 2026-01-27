import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const UNIQUE_ID = `TEST_${Date.now()}_F68`;
const TEST_PASSWORD = 'password123';
const TEST_EMAIL = `test_student_${UNIQUE_ID}@example.com`;

async function createTestStudent() {
  try {
    // Check if user already exists
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, TEST_EMAIL))
      .limit(1);

    if (existing) {
      console.log('✅ Test student already exists');
      console.log('   Email:', existing.email);
      console.log('   ID:', existing.id);
      console.log('   Password:', TEST_PASSWORD);
      process.exit(0);
    }

    // Create new test student
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);

    const [newUser] = await db
      .insert(users)
      .values({
        name: `Test Student ${UNIQUE_ID}`,
        email: TEST_EMAIL,
        passwordHash: passwordHash,
        role: 'student',
        emailVerified: true,
      })
      .returning();

    console.log('✅ Created test student');
    console.log('   Email:', newUser.email);
    console.log('   ID:', newUser.id);
    console.log('   Password:', TEST_PASSWORD);
    console.log('');
    console.log('Use these credentials for browser automation test:');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test student:', error);
    process.exit(1);
  }
}

createTestStudent();
