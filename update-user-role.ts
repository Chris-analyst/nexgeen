import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function updateRole() {
  console.log('Updating user role to admin...');

  const result = await db.update(users)
    .set({ role: 'admin' })
    .where(eq(users.email, 'admin_feature_21@test.com'))
    .returning();

  if (result.length > 0) {
    console.log('✓ User updated to admin:');
    console.log('  Email:', result[0].email);
    console.log('  Name:', result[0].name);
    console.log('  Role:', result[0].role);
  } else {
    console.log('✗ User not found');
  }
}

updateRole().catch(console.error);
