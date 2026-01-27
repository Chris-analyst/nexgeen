import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUserDeleted() {
  const email = 'delete-test-94-feature@example.com';

  // Check if user exists
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    console.log('✅ User successfully deleted from database');
    console.log('Email:', email);
    console.log('User NOT found in database (as expected)');
    return true;
  } else {
    console.log('❌ User still exists in database');
    console.log('User ID:', user.id);
    console.log('Email:', user.email);
    console.log('Name:', user.name);
    return false;
  }
}

checkUserDeleted()
  .then((deleted) => process.exit(deleted ? 0 : 1))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
