import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestStudent() {
  const email = 'test_student_57@example.com';
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name: 'Test Student Feature 57',
      role: 'student',
      emailVerified: true,
    }).returning();

    console.log('✅ Test student created:', user[0]);
    console.log('Email:', email);
    console.log('Password:', password);
  } catch (error) {
    console.error('❌ Error creating test student:', error);
  } finally {
    process.exit(0);
  }
}

createTestStudent();
