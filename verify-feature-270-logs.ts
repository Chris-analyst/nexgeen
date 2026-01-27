import { db } from './lib/db/drizzle';
import { activityLogs, users, programs } from './lib/db/schema';
import { eq, desc } from 'drizzle-orm';

async function verifyFeature270Logs() {
  console.log('\n=== Verifying Feature #270: Admin action logging ===\n');

  // Get the most recent logs
  const logs = await db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      entityType: activityLogs.entityType,
      entityId: activityLogs.entityId,
      userId: activityLogs.userId,
      userEmail: users.email,
      createdAt: activityLogs.createdAt,
      metadata: activityLogs.metadata,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .orderBy(desc(activityLogs.createdAt))
    .limit(10);

  console.log(`Found ${logs.length} recent activity logs:\n`);

  if (logs.length === 0) {
    console.log('❌ No activity logs found!');
    console.log('\nExpected: At least one log entry for program_deleted action');
    console.log('Actual: No logs in activity_logs table');
    return false;
  }

  // Check for program_deleted action
  const programDeletedLog = logs.find(log => log.action === 'program_deleted');

  if (!programDeletedLog) {
    console.log('❌ No program_deleted log found!');
    console.log('\nExpected: A log entry with action="program_deleted"');
    console.log('Actual: No such log exists');
    console.log('\nRecent logs:');
    logs.forEach(log => {
      console.log(`- ${log.action} | ${log.entityType} | User: ${log.userEmail} | ${log.createdAt}`);
    });
    return false;
  }

  console.log('✅ Found program_deleted log entry!');
  console.log('\n--- Log Details ---');
  console.log(`ID: ${programDeletedLog.id}`);
  console.log(`Action: ${programDeletedLog.action}`);
  console.log(`Entity Type: ${programDeletedLog.entityType}`);
  console.log(`Entity ID: ${programDeletedLog.entityId}`);
  console.log(`User ID: ${programDeletedLog.userId}`);
  console.log(`User Email: ${programDeletedLog.userEmail}`);
  console.log(`Created At: ${programDeletedLog.createdAt}`);
  console.log(`Metadata: ${JSON.stringify(programDeletedLog.metadata, null, 2)}`);

  // Verify all required fields
  const checks = [
    {
      field: 'action',
      expected: 'program_deleted',
      actual: programDeletedLog.action,
      pass: programDeletedLog.action === 'program_deleted'
    },
    {
      field: 'entityType',
      expected: 'program',
      actual: programDeletedLog.entityType,
      pass: programDeletedLog.entityType === 'program'
    },
    {
      field: 'entityId',
      expected: 'exists (UUID)',
      actual: programDeletedLog.entityId,
      pass: programDeletedLog.entityId !== null && programDeletedLog.entityId !== undefined
    },
    {
      field: 'userId',
      expected: 'exists (UUID)',
      actual: programDeletedLog.userId,
      pass: programDeletedLog.userId !== null && programDeletedLog.userId !== undefined
    },
    {
      field: 'userEmail',
      expected: 'admin_feature_270@test.com',
      actual: programDeletedLog.userEmail,
      pass: programDeletedLog.userEmail === 'admin_feature_270@test.com'
    },
    {
      field: 'createdAt',
      expected: 'exists (Date)',
      actual: programDeletedLog.createdAt,
      pass: programDeletedLog.createdAt !== null && programDeletedLog.createdAt !== undefined
    }
  ];

  console.log('\n--- Verification Checks ---');
  let allPassed = true;
  checks.forEach(check => {
    const status = check.pass ? '✅' : '❌';
    console.log(`${status} ${check.field}:`);
    console.log(`   Expected: ${check.expected}`);
    console.log(`   Actual: ${check.actual}`);
    if (!check.pass) allPassed = false;
  });

  return allPassed;
}

verifyFeature270Logs()
  .then((success) => {
    console.log('\n=== Verification Result ===');
    if (success) {
      console.log('✅ Feature #270 is WORKING CORRECTLY!');
      console.log('All admin action logging requirements are met.');
    } else {
      console.log('❌ Feature #270 has ISSUES!');
      console.log('Some verification checks failed.');
    }
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  });
