/**
 * Script to create/reset an admin user for testing Feature #248
 * Run with: npx tsx create-admin-248.ts
 */

import { hash } from 'bcryptjs';
import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createAdminUser() {
  try {
    const email = 'admin@nexgeen.com';
    const password = 'admin123';
    const name = 'Admin User';

    // Check if admin already exists
    const existing = await db.select().from(users).where(eq(users.email, email));

    if (existing.length > 0) {
      console.log('✅ Admin user already exists:', email);
      console.log('User ID:', existing[0].id);
      console.log('Role:', existing[0].role);

      // Update password to ensure it's correct
      const hashedPassword = await hash(password, 10);
      await db.update(users)
        .set({ passwordHash: hashedPassword })
        .where(eq(users.email, email));

      console.log('✅ Password updated to:', password);
      return;
    }

    // Hash password
    const hashedPassword = await hash(password, 10);

    // Create admin user
    const [newAdmin] = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name,
      role: 'admin',
    }).returning();

    console.log('✅ Admin user created successfully!');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('User ID:', newAdmin.id);
    console.log('Role:', newAdmin.role);

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser()
  .then(() => {
    console.log('\n✅ Script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
