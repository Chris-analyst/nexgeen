import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';

async function checkOrCreateAdmin() {
  const admin = await db.query.users.findFirst({
    where: eq(users.role, 'admin')
  });

  if (admin) {
    console.log('✓ Admin found:', admin.email, admin.name);
  } else {
    console.log('Creating admin user...');
    const [newAdmin] = await db.insert(users).values({
      name: 'Admin User',
      email: 'admin@nexgeen.com',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin'
    }).returning();
    console.log('✓ Admin created:', newAdmin.email);
    console.log('  Password: admin123');
  }

  process.exit(0);
}

checkOrCreateAdmin().catch(console.error);
