import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function setAdminPassword() {
  const email = 'admin@nexgeen.com';
  const newPassword = 'Admin1234!';

  console.log('Setting admin password for testing...\n');

  const admin = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!admin) {
    console.log('✗ Admin user not found');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.email, email));

  console.log('✓ Admin password updated');
  console.log(`\nLogin credentials:`);
  console.log(`  Email: ${email}`);
  console.log(`  Password: ${newPassword}`);

  process.exit(0);
}

setAdminPassword().catch(console.error);
