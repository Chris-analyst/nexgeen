import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestStudent() {
  const email = `teststudent_feature69_${Date.now()}@test.com`;
  const password = 'test123456';
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const [user] = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name: 'Test Student Feature 69',
      role: 'student',
      emailVerified: true,
    }).returning();

    console.log('✅ Test student created:');
    console.log('   Email:', email);
    console.log('   Password:', password);
    console.log('   User ID:', user.id);
    console.log('');
    console.log('Save these credentials for testing!');
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('ℹ️ User already exists');
    } else {
      console.error('❌ Error creating user:', error);
    }
  }

  process.exit(0);
}

createTestStudent().catch(console.error);
