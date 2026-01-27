import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config();

async function checkAvatar() {
  const user = await db
    .select({
      id: users.id,
      email: users.email,
      avatarUrl: users.avatarUrl
    })
    .from(users)
    .where(eq(users.email, 'feature75test@test.com'))
    .limit(1);

  if (user.length > 0) {
    console.log('User found:');
    console.log(`- Email: ${user[0].email}`);
    console.log(`- Avatar URL: ${user[0].avatarUrl || 'Not set'}`);
  } else {
    console.log('User not found');
  }

  process.exit(0);
}

checkAvatar().catch(console.error);
