import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUser() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test-feature-188@example.com'))
    .limit(1);

  if (user) {
    console.log('✅ User found in database:');
    console.log('   Email:', user.email);
    console.log('   Name:', user.name);
    console.log('   ID:', user.id);
    console.log('   Created At:', user.createdAt);

    // Check password hash length (should be 60 chars for bcrypt)
    console.log('   Password Hash Length:', user.passwordHash.length);
    console.log('   Password Hash (first 10):', user.passwordHash.substring(0, 10));
  } else {
    console.log('❌ User not found in database');
  }

  process.exit(0);
}

checkUser().catch(console.error);
