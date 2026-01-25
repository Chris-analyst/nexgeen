import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTestUsersForFeature143() {
  // Check admin user
  const [admin] = await db.select().from(users).where(eq(users.email, 'feature143-admin@nexgeen.test')).limit(1);

  if (admin) {
    console.log('✅ Admin user exists:');
    console.log('   Email:', admin.email);
    console.log('   ID:', admin.id);
    console.log('   Role:', admin.role);
    console.log('   Name:', admin.name);
  } else {
    console.log('❌ Admin user NOT found');
  }

  // Check student user
  const [student] = await db.select().from(users).where(eq(users.email, 'feature143-student@nexgeen.test')).limit(1);

  if (student) {
    console.log('\n✅ Student user exists:');
    console.log('   Email:', student.email);
    console.log('   ID:', student.id);
    console.log('   Role:', student.role);
    console.log('   Name:', student.name);
  } else {
    console.log('\n❌ Student user NOT found');
  }
}

checkTestUsersForFeature143().catch(console.error);
