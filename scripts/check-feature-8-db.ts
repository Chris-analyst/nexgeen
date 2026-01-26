import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkFeature8Upload() {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      avatarUrl: users.avatarUrl,
      updatedAt: users.updatedAt
    })
    .from(users)
    .where(eq(users.email, 'feature8-test@example.com'))
    .limit(1);

  if (!user) {
    console.log('❌ Test user not found in database');
    return;
  }

  console.log('✅ User found in database');
  console.log('   Email:', user.email);
  console.log('   Name:', user.name);
  console.log('   Avatar URL:', user.avatarUrl || 'NOT SET');
  console.log('   Updated At:', user.updatedAt);

  // Verify the avatar URL points to our uploaded file
  if (user.avatarUrl && user.avatarUrl.includes('avatar-1769357602709-sqbr8cvmlve.png')) {
    console.log('\n✅ SUCCESS: Avatar URL in database matches uploaded file!');
    console.log('   File persists correctly in database');
  } else if (user.avatarUrl) {
    console.log('\n⚠️  Avatar URL exists but may not match the uploaded file');
    console.log('   Expected: avatar-1769357602709-sqbr8cvmlve.png');
    console.log('   Found:', user.avatarUrl);
  } else {
    console.log('\n❌ Avatar URL not saved to database');
  }
}

checkFeature8Upload()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
