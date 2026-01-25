import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestAdmin() {
  const passwordHash = await hash('admin123', 10);

  const admin = await db.insert(users).values({
    email: 'feature135-admin@nexgeen.test',
    name: 'Feature 135 Admin User',
    passwordHash,
    role: 'admin',
    emailVerified: true,
  }).returning();

  console.log('Created admin user:');
  console.log('- Email: feature135-admin@nexgeen.test');
  console.log('- Password: admin123');
  console.log('- ID:', admin[0].id);
  console.log('- Role: admin');
}

createTestAdmin().catch(console.error);
