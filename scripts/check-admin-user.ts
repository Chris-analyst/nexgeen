import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const [admin] = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
  if (admin) {
    console.log('Admin email:', admin.email);
    console.log('Admin name:', admin.name);
  } else {
    console.log('No admin found');
  }
  process.exit(0);
}
checkAdmin();
