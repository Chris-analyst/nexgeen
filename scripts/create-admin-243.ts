import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import * as bcrypt from 'bcryptjs';

async function createAdmin() {
  const [newAdmin] = await db.insert(users).values({
    name: 'Feature 243 Admin',
    email: 'admin243@nexgeen.test',
    passwordHash: await bcrypt.hash('admin123', 10),
    role: 'admin'
  }).returning();

  console.log('✓ Admin created for testing feature #243');
  console.log('  Email:', newAdmin.email);
  console.log('  Password: admin123');

  process.exit(0);
}

createAdmin().catch(console.error);
