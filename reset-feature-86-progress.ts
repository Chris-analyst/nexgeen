import { db } from './lib/db/drizzle';
import { lessonProgress, enrollments } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function resetProgress() {
  console.log('🔄 Resetting Feature #86 lesson progress...\n');

  const userEmail = 'feature86_test@example.com';
  const userId = 'bde6deaf-fa58-44b8-983a-ad3514a609b0';
  const programId = '3b3641bd-9fd9-4211-8466-f700091e6b0a';

  // Delete all lesson progress for this user
  await db
    .delete(lessonProgress)
    .where(eq(lessonProgress.userId, userId));

  console.log('✅ Deleted all lesson progress records');

  // Reset enrollment progress to 0%
  await db
    .update(enrollments)
    .set({ progressPercentage: 0 })
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.programId, programId)
      )
    );

  console.log('✅ Reset enrollment progress to 0%');
  console.log('\n✅ Ready for fresh testing!');
}

resetProgress()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
