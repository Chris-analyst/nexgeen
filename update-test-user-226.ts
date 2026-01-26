import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

/**
 * Update test user #226 with proper password hash
 */

async function updateTestUser226() {
  try {
    const email = 'test226@example.com';
    const password = 'password123';

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Update the user
    const [updatedUser] = await db
      .update(users)
      .set({
        passwordHash: passwordHash,
      })
      .where(eq(users.email, email))
      .returning();

    console.log('✅ Updated test user with password hash');
    console.log('   Email:', email);
    console.log('   Password:', password);
    console.log('   User ID:', updatedUser.id);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating test user:', error);
    process.exit(1);
  }
}

updateTestUser226();
