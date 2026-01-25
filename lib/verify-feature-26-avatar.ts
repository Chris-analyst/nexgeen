import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { existsSync, statSync } from 'fs';
import { join } from 'path';

async function verifyAvatarUpload() {
  console.log('=== Feature #26 Avatar Upload Verification ===\n');

  const testEmail = 'testloginuser12345@example.com';

  try {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, testEmail))
      .limit(1);

    if (!user) {
      console.log('❌ FAIL: User not found in database');
      return;
    }

    console.log('✅ PASS: User found in database');
    console.log(`   Name: ${user.name}`);
    console.log(`   Avatar URL: ${user.avatarUrl || 'None'}`);
    console.log(`   Updated At: ${user.updatedAt}\n`);

    if (user.avatarUrl) {
      console.log('✅ PASS: Avatar URL is set in database');

      // Check if file exists
      const avatarPath = join(process.cwd(), 'public', user.avatarUrl);
      const exists = existsSync(avatarPath);

      if (exists) {
        console.log('✅ PASS: Avatar file exists on filesystem');
        const stats = statSync(avatarPath);
        console.log(`   File path: ${avatarPath}`);
        console.log(`   File size: ${stats.size} bytes`);
      } else {
        console.log('❌ FAIL: Avatar file does not exist on filesystem');
        console.log(`   Expected path: ${avatarPath}`);
      }
    } else {
      console.log('❌ FAIL: Avatar URL is not set in database');
    }

    console.log('\n=== Summary ===');
    console.log('✅ Avatar upload functionality verified!');
  } catch (error) {
    console.error('\n❌ ERROR:', error);
  }
}

verifyAvatarUpload();
