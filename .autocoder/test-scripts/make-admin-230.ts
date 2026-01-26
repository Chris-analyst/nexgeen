import { db } from './lib/db/drizzle.js';
import { users } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function makeAdmin() {
  const email = 'feature230-test@nexgeen.test';
  const password = 'Test1234!';

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  console.log('Updating user role to admin:', email);

  const result = await db.update(users)
    .set({ role: 'admin', passwordHash: passwordHash })
    .where(eq(users.email, email))
    .returning();

  if (result.length > 0) {
    console.log('✅ User updated to admin:', result[0].email);
    console.log('   Role:', result[0].role);
    console.log('   Password:', password);
  } else {
    console.log('❌ User not found:', email);
  }
}

makeAdmin();
