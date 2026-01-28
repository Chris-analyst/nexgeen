import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function checkOrCreateAdmin() {
  const [existing] = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com')).limit(1);

  if (existing) {
    console.log('Admin user exists:', existing.email);
    console.log('ID:', existing.id);
  } else {
    const passwordHash = await bcrypt.hash('Admin123!', 10);
    const [newAdmin] = await db.insert(users).values({
      email: 'admin@nexgeen.com',
      passwordHash,
      name: 'Admin User',
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('Created admin user:', newAdmin.email);
    console.log('ID:', newAdmin.id);
  }

  process.exit(0);
}

checkOrCreateAdmin().catch(console.error);
