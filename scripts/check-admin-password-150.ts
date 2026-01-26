import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function checkAdmin() {
  const admin = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com'));

  if (admin.length > 0) {
    console.log('Admin user exists:', admin[0].email);
    console.log('Role:', admin[0].role);
    console.log('ID:', admin[0].id);

    // Test password
    const testPassword = 'Admin@123';
    const isValid = await bcrypt.compare(testPassword, admin[0].passwordHash);
    console.log('Password "Admin@123" valid:', isValid);

    // Test alternative passwords
    const altPasswords = ['admin123', 'password', 'Admin123'];
    for (const pwd of altPasswords) {
      const valid = await bcrypt.compare(pwd, admin[0].passwordHash);
      if (valid) {
        console.log(`Found valid password: "${pwd}"`);
      }
    }
  } else {
    console.log('No admin user found');
  }
  process.exit(0);
}

checkAdmin();
