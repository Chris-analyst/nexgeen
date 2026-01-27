import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import { unlink } from 'fs/promises';
import { join } from 'path';

const TEST_EMAIL = 'feature_75_test@example.com';
const AVATAR_FILE = 'avatar-1769492107395-llr17qbedxr.png';

async function cleanup() {
  try {
    // Get user to find avatar URL
    const [user] = await db
      .select({ avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.email, TEST_EMAIL))
      .limit(1);

    // Delete avatar file if exists
    if (user?.avatarUrl) {
      const filename = user.avatarUrl.split('/').pop();
      if (filename) {
        const filepath = join(process.cwd(), 'storage', 'avatars', filename);
        try {
          await unlink(filepath);
          console.log('✅ Avatar file deleted:', filename);
        } catch (err: any) {
          if (err.code !== 'ENOENT') {
            console.error('⚠️  Could not delete avatar file:', err.message);
          }
        }
      }
    }

    // Delete user from database
    const result = await db
      .delete(users)
      .where(eq(users.email, TEST_EMAIL))
      .returning();

    if (result.length > 0) {
      console.log('✅ Test user deleted');
      console.log('Email:', TEST_EMAIL);
    } else {
      console.log('ℹ️  Test user not found (may already be deleted)');
    }

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  }
}

cleanup();
