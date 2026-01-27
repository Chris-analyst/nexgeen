/**
 * Create or check admin user for Feature #21 testing
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('=== Admin User Check/Creation ===\n');

  // Check for existing admin
  const existingAdmin = await db.select().from(users).where(eq(users.email, 'admin@test.com')).limit(1);

  if (existingAdmin.length > 0) {
    console.log('✓ Admin user already exists:');
    console.log('  Email:', existingAdmin[0].email);
    console.log('  Name:', existingAdmin[0].name);
    console.log('  Role:', existingAdmin[0].role);
    console.log('\nYou can login with:');
    console.log('  Email: admin@test.com');
    console.log('  Password: password123 (or whatever you set)');
  } else {
    console.log('Creating new admin user...');

    const hashedPassword = await bcrypt.hash('password123', 10);

    const newAdmin = await db.insert(users).values({
      email: 'admin@test.com',
      name: 'Admin User',
      passwordHash: hashedPassword,
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('✓ Admin user created:');
    console.log('  Email:', newAdmin[0].email);
    console.log('  Name:', newAdmin[0].name);
    console.log('  Role:', newAdmin[0].role);
    console.log('\nYou can now login with:');
    console.log('  Email: admin@test.com');
    console.log('  Password: password123');
  }

  console.log('\n=== Complete ===');
}

main().catch(console.error);
