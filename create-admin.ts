import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

async function checkAdmin() {
  const [admin] = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com'));

  if (admin) {
    console.log('Admin user exists:', admin.email);
    console.log('Role:', admin.role);
  } else {
    console.log('Admin user does not exist. Creating one...');
    const passwordHash = await hashPassword('admin123');
    const [newAdmin] = await db.insert(users).values({
      email: 'admin@nexgeen.com',
      passwordHash,
      name: 'Admin User',
      role: 'admin',
      emailVerified: true
    }).returning();
    console.log('Created admin user:', newAdmin.email);
  }
}

checkAdmin().catch(console.error);
