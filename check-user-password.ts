import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config();

async function checkUserPassword() {
  const user = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      passwordHash: users.passwordHash
    })
    .from(users)
    .where(eq(users.email, 'feature256901@test.com'))
    .limit(1);

  if (user.length > 0) {
    console.log('User found:');
    console.log(`- Email: ${user[0].email}`);
    console.log(`- Name: ${user[0].name}`);
    console.log(`- Has password: ${!!user[0].passwordHash}`);
  } else {
    console.log('User not found');
  }

  process.exit(0);
}

checkUserPassword().catch(console.error);
