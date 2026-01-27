import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_EMAIL = 'feature_75_test@example.com';

async function verifyAvatarUpload() {
  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl
      })
      .from(users)
      .where(eq(users.email, TEST_EMAIL))
      .limit(1);

    if (!user) {
      console.log('❌ Test user not found');
      console.log('Email:', TEST_EMAIL);
      return;
    }

    console.log('✅ User found');
    console.log('ID:', user.id);
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Avatar URL:', user.avatarUrl);

    if (!user.avatarUrl) {
      console.log('❌ Avatar URL is NULL - upload may have failed');
    } else {
      console.log('✅ Avatar URL is set in database');
      console.log('   URL:', user.avatarUrl);

      // Verify URL format
      if (user.avatarUrl.startsWith('/api/files/avatars/')) {
        console.log('✅ Avatar URL has correct format');
        const filename = user.avatarUrl.split('/').pop();
        console.log('   Filename:', filename);
      } else {
        console.log('⚠️  Unexpected URL format:', user.avatarUrl);
      }
    }
  } catch (error) {
    console.error('❌ Error verifying avatar:', error);
  }
}

verifyAvatarUpload();
