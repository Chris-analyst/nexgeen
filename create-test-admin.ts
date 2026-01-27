import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const [newAdmin] = await db.insert(users).values({
    name: 'Feature 85 Test Admin',
    email: 'feature85admin@example.com',
    passwordHash: hashedPassword,
    role: 'admin',
  }).returning();

  console.log('Created admin user:');
  console.log('  Name:', newAdmin.name);
  console.log('  Email:', newAdmin.email);
  console.log('  Password: admin123');
  console.log('  Role:', newAdmin.role);

  process.exit(0);
}

createAdmin().catch(console.error);
