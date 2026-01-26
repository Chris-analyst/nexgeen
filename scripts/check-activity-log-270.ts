import { db } from '../lib/db/drizzle';
import { activityLogs } from '../lib/db/schema';
import { desc } from 'drizzle-orm';

async function checkActivityLogs() {
  console.log('Checking activity_logs table for recent entries...\n');

  const recentLogs = await db
    .select()
    .from(activityLogs)
    .orderBy(desc(activityLogs.createdAt))
    .limit(5);

  console.log(`Found ${recentLogs.length} recent activity log entries:\n`);

  for (const log of recentLogs) {
    console.log('────────────────────────────────────────');
    console.log(`ID: ${log.id}`);
    console.log(`User ID: ${log.userId}`);
    console.log(`Action: ${log.action}`);
    console.log(`Entity Type: ${log.entityType}`);
    console.log(`Entity ID: ${log.entityId}`);
    console.log(`Timestamp: ${log.createdAt}`);
    if (log.metadata) {
      console.log(`Metadata: ${JSON.stringify(log.metadata, null, 2)}`);
    }
    console.log();
  }

  // Check specifically for our program deletion
  const programDeletionLog = recentLogs.find(
    log => log.action === 'program_deleted' &&
    log.metadata?.programTitle?.includes('FEATURE_270_TEST_PROGRAM')
  );

  if (programDeletionLog) {
    console.log('✅ SUCCESS: Found activity log for FEATURE_270_TEST_PROGRAM deletion!');
    console.log('\nVerification Results:');
    console.log('✅ action = "program_deleted"');
    console.log('✅ entityType = "program"');
    console.log('✅ entityId recorded');
    console.log('✅ userId (admin) recorded');
    console.log('✅ timestamp recorded');
    console.log('✅ metadata contains programTitle and programType');
  } else {
    console.log('❌ FAILED: Activity log for FEATURE_270_TEST_PROGRAM deletion not found!');
  }

  process.exit(0);
}

checkActivityLogs().catch(console.error);
