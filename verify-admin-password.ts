import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { comparePasswords } from '@/lib/auth/session';

async function verifyPassword() {
  const email = 'test-admin-404@test.com';
  const password = 'test123';

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log('✅ User found:', user.email);
  console.log('   ID:', user.id);
  console.log('   Role:', user.role);

  const isValid = await comparePasswords(password, user.passwordHash);

  if (isValid) {
    console.log('✅ Password is valid!');
  } else {
    console.log('❌ Password is invalid');
    console.log('   Trying with hash check...');

    // Test with bcrypt directly
    const bcrypt = await import('bcryptjs');
    const bcryptValid = await bcrypt.compare(password, user.passwordHash);

    if (bcryptValid) {
      console.log('✅ Bcrypt says password is valid');
    } else {
      console.log('❌ Bcrypt says password is invalid too');
    }
  }

  process.exit(0);
}

verifyPassword().catch(console.error);
