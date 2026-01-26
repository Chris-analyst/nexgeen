import { db } from './lib/db/drizzle.js';
import { users } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';

async function makeAdmin() {
  const email = 'feature163-regression-test@nexgeen.test';

  console.log('Updating user role to admin:', email);

  const result = await db.update(users)
    .set({ role: 'admin' })
    .where(eq(users.email, email))
    .returning();

  if (result.length > 0) {
    console.log('✅ User updated to admin:', result[0].email);
    console.log('   Role:', result[0].role);
  } else {
    console.log('❌ User not found:', email);
  }
}

makeAdmin();
