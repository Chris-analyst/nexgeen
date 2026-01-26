import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createAdmin() {
  const passwordHash = await hash('Admin123!', 10);

  const [admin] = await db
    .insert(users)
    .values({
      name: 'Feature 163 Admin',
      email: 'feature163-admin@nexgeen.test',
      passwordHash,
      role: 'admin',
      emailVerified: true,
    })
    .returning();

  console.log('Admin created:');
  console.log('Email:', admin.email);
  console.log('Password: Admin123!');
  console.log('Name:', admin.name);
}

createAdmin().then(() => process.exit(0));
