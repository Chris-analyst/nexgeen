import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function fixAdminPassword() {
  const adminEmail = 'admin-250@example.com';

  // Delete existing admin
  await db.delete(users).where(eq(users.email, adminEmail));
  console.log('✓ Deleted existing admin');

  // Recreate with correct password
  await db.insert(users).values({
    email: adminEmail,
    name: 'Feature 250 Admin',
    passwordHash: '$2b$10$8vse.jkGekUzsYUvX7fiZeIwb9xINE5bONZniRyCDAGNSHQ77FSBy',
    role: 'admin',
    emailVerified: true,
  });
  console.log('✓ Created admin with correct password');

  console.log('\nAdmin credentials:');
  console.log('  Email:', adminEmail);
  console.log('  Password: password123');

  process.exit(0);
}

fixAdminPassword().catch(console.error);
