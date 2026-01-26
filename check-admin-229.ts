import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const admin = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com')).limit(1);
  console.log('Admin user found:', admin.length > 0);
  if (admin.length > 0) {
    console.log('Admin details:', { id: admin[0].id, email: admin[0].email, role: admin[0].role });
  }
  process.exit(0);
}

checkAdmin();
