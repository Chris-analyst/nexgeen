import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkFeature132User() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature132-success@example.com'))
    .limit(1);

  if (user) {
    console.log('✅ User found in database:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Created at: ${user.createdAt}`);
    return true;
  } else {
    console.log('❌ User not found in database');
    return false;
  }
}

checkFeature132User()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
