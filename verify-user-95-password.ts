import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function verifyPassword() {
  const userList = await db.select().from(users).where(eq(users.email, 'feature95_1769510841384@test.com'));

  if (userList.length > 0) {
    const user = userList[0];
    const isValid = await bcrypt.compare('test123', user.password);
    console.log('User:', user.email);
    console.log('Password valid:', isValid);
    if (!isValid) {
      console.log('Hashed password in DB:', user.password.substring(0, 20) + '...');
    }
  } else {
    console.log('User not found');
  }
}

verifyPassword().catch(console.error);
