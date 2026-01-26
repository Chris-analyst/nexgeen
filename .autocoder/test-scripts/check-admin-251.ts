import { db } from './lib/db/drizzle.js';
import { users } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function checkUser() {
  const email = 'admin-251-test@nexgeen.test';

  const existing = await db.select().from(users).where(eq(users.email, email));

  if (existing.length > 0) {
    console.log('User exists:', existing[0]);
    console.log('Password hash:', existing[0].passwordHash?.substring(0, 20) + '...');
  } else {
    console.log('User does not exist');

    // Create it
    const passwordHash = await bcrypt.hash('Admin1234!', 10);
    const result = await db.insert(users).values({
      email,
      passwordHash,
      name: 'Feature 251 Test Admin',
      role: 'admin',
    }).returning();

    console.log('Created user:', result[0]);
  }

  process.exit(0);
}

checkUser().catch(console.error);
