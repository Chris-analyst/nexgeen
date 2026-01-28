import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const [admin] = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com')).limit(1);

  if (admin) {
    console.log('Admin user found:', admin.email);
    console.log('ID:', admin.id);
    console.log('Name:', admin.name);
    console.log('Role:', admin.role);
    console.log('Email verified:', admin.emailVerified);
    console.log('Has password hash:', !!admin.passwordHash);
  } else {
    console.log('Admin user NOT found!');
  }

  process.exit(0);
}

checkAdmin().catch(console.error);
