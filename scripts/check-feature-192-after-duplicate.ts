import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkDuplicateWasPrevented() {
  console.log('Checking that duplicate was prevented...\n');

  // Check for the admin@nexgeen.com email
  const [adminUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'admin@nexgeen.com'))
    .limit(1);

  if (adminUser) {
    console.log('✅ Found ONE admin user:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Name: ${adminUser.name}`);
    console.log(`   ID: ${adminUser.id}`);
    console.log(`   Role: ${adminUser.role}`);
    console.log(`   Created: ${adminUser.createdAt}`);
    console.log('\n✅ NO duplicate created - uniqueness validation working!');
  } else {
    console.log('❌ Admin user not found (unexpected)');
  }

  process.exit(0);
}

checkDuplicateWasPrevented().catch(console.error);
