import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const email = 'feature98-test@example.com';
  const password = 'TestPass123';
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const [user] = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name: 'Feature 98 Test User',
      role: 'student',
      emailVerified: true,
    }).returning();

    console.log('✅ Test user created:');
    console.log('   Email:', email);
    console.log('   Password:', password);
    console.log('   User ID:', user.id);
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('ℹ️ User already exists, using existing account');
      console.log('   Email:', email);
      console.log('   Password:', password);
    } else {
      console.error('❌ Error creating user:', error);
    }
  }

  process.exit(0);
}

createTestUser().catch(console.error);
