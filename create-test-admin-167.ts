import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const email = `admin_feature167@test.com`;
  const password = 'test123456';
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const [user] = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name: 'Feature 167 Test Admin',
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('✅ Test admin created:');
    console.log('   Email:', email);
    console.log('   Password:', password);
    console.log('   User ID:', user.id);
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('ℹ️ User already exists, using existing credentials:');
      console.log('   Email:', email);
      console.log('   Password:', password);
    } else {
      console.error('❌ Error:', error.message);
    }
  }

  process.exit(0);
}

createAdmin().catch(console.error);
