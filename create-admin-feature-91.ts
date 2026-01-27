import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const email = 'feature91admin@example.com';
  const password = 'admin123';

  const hashedPassword = await bcrypt.hash(password, 10);

  const [newAdmin] = await db.insert(users).values({
    name: 'Feature 91 Test Admin',
    email,
    passwordHash: hashedPassword,
    role: 'admin',
  }).returning();

  console.log('Created admin user:');
  console.log('  ID:', newAdmin.id);
  console.log('  Name:', newAdmin.name);
  console.log('  Email:', newAdmin.email);
  console.log('  Password:', password);
  console.log('  Role:', newAdmin.role);

  process.exit(0);
}

createAdmin().catch(console.error);
