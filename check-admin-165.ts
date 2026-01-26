import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const [admin] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'admin@nexgeen.com'))
    .limit(1);

  if (admin) {
    console.log('Admin exists:', admin.email);
    console.log('ID:', admin.id);
  } else {
    console.log('Admin not found. Creating...');
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash('admin123', 10);

    const [newAdmin] = await db.insert(users)
      .values({
        name: 'Admin User',
        email: 'admin@nexgeen.com',
        passwordHash,
        role: 'admin',
        emailVerified: true,
      })
      .returning();

    console.log('Admin created:', newAdmin.email);
    console.log('Password: admin123');
  }
}

checkAdmin()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
