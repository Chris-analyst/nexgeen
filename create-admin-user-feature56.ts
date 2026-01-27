import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
  try {
    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, 'feature56@test.com')).limit(1);

    if (existing.length > 0) {
      console.log('USER_EXISTS');
      console.log('USER_ID:', existing[0].id);
      console.log('EMAIL:', existing[0].email);
      console.log('PASSWORD: testpass123');
      return;
    }

    // Create new admin user
    const hashedPassword = await bcrypt.hash('testpass123', 10);
    const newUser = await db.insert(users).values({
      email: 'feature56@test.com',
      passwordHash: hashedPassword,
      name: 'Feature 56 Admin',
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('USER_CREATED');
    console.log('USER_ID:', newUser[0].id);
    console.log('EMAIL:', newUser[0].email);
    console.log('PASSWORD: testpass123');
  } catch (error) {
    console.error('Error:', error);
  }
}

createAdminUser();
