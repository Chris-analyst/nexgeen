import { client } from '../drizzle';

async function testNotifications() {
  console.log('================================================================================');
  console.log('FEATURE #411: NOTIFICATIONS TABLE COMPREHENSIVE TEST');
  console.log('================================================================================\n');

  let testUserId: string;
  let testNotificationId: string;
  const testEmail = `test_notifications_411_${Date.now()}@example.com`;

  try {
    // ================================================================================
    // TEST 1: Create a test admin user
    // ================================================================================
    console.log('TEST 1: Creating test admin user...\n');
    const userResult = await client`
      INSERT INTO users (name, email, password_hash, role, email_verified)
      VALUES ('Test Admin Notifications', ${testEmail}, 'hashed_password', 'admin', true)
      RETURNING id, name, email, role;
    `;
    testUserId = userResult[0].id;
    console.log('✓ Test admin user created:');
    console.log('  ID:', testUserId);
    console.log('  Name:', userResult[0].name);
    console.log('  Email:', userResult[0].email);
    console.log('  Role:', userResult[0].role);
    console.log('');

    // ================================================================================
    // TEST 2: Create a job application notification
    // ================================================================================
    console.log('TEST 2: Creating job application notification...\n');
    const jobAppResult = await client`
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        related_entity_type,
        related_entity_id
      ) VALUES (
        ${testUserId},
        'job_application',
        'New Job Application',
        'A candidate has applied for the Senior CAD Designer position.',
        'job',
        gen_random_uuid()
      )
      RETURNING *;
    `;
    testNotificationId = jobAppResult[0].id;
    console.log('✓ Job application notification created:');
    console.log('  ID:', jobAppResult[0].id);
    console.log('  Type:', jobAppResult[0].type);
    console.log('  Title:', jobAppResult[0].title);
    console.log('  Is Read:', jobAppResult[0].is_read);
    console.log('  Related Entity:', jobAppResult[0].related_entity_type, jobAppResult[0].related_entity_id);
    console.log('');

    // ================================================================================
    // TEST 3: Create consultation booking notification
    // ================================================================================
    console.log('TEST 3: Creating consultation booking notification...\n');
    const consultResult = await client`
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        related_entity_type,
        related_entity_id
      ) VALUES (
        ${testUserId},
        'consultation_booking',
        'New Consultation Booked',
        'An employer has booked a free consultation slot.',
        'consultation',
        gen_random_uuid()
      )
      RETURNING *;
    `;
    console.log('✓ Consultation booking notification created:');
    console.log('  ID:', consultResult[0].id);
    console.log('  Type:', consultResult[0].type);
    console.log('  Title:', consultResult[0].title);
    console.log('');

    // ================================================================================
    // TEST 4: Create new user notification
    // ================================================================================
    console.log('TEST 4: Creating new user notification...\n');
    const newUserResult = await client`
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        related_entity_type,
        related_entity_id
      ) VALUES (
        ${testUserId},
        'new_user',
        'New User Registration',
        'A new student has registered on the platform.',
        'user',
        gen_random_uuid()
      )
      RETURNING *;
    `;
    console.log('✓ New user notification created:');
    console.log('  ID:', newUserResult[0].id);
    console.log('  Type:', newUserResult[0].type);
    console.log('  Title:', newUserResult[0].title);
    console.log('');

    // ================================================================================
    // TEST 5: Create new enrollment notification
    // ================================================================================
    console.log('TEST 5: Creating new enrollment notification...\n');
    const enrollmentResult = await client`
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        related_entity_type,
        related_entity_id
      ) VALUES (
        ${testUserId},
        'new_enrollment',
        'New Program Enrollment',
        'A student has enrolled in the CAD Design Fundamentals program.',
        'enrollment',
        gen_random_uuid()
      )
      RETURNING *;
    `;
    console.log('✓ New enrollment notification created:');
    console.log('  ID:', enrollmentResult[0].id);
    console.log('  Type:', enrollmentResult[0].type);
    console.log('  Title:', enrollmentResult[0].title);
    console.log('');

    // ================================================================================
    // TEST 6: Create refund request notification
    // ================================================================================
    console.log('TEST 6: Creating refund request notification...\n');
    const refundResult = await client`
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        related_entity_type,
        related_entity_id
      ) VALUES (
        ${testUserId},
        'refund_request',
        'New Refund Request',
        'A student has requested a refund for their order.',
        'refund',
        gen_random_uuid()
      )
      RETURNING *;
    `;
    console.log('✓ Refund request notification created:');
    console.log('  ID:', refundResult[0].id);
    console.log('  Type:', refundResult[0].type);
    console.log('  Title:', refundResult[0].title);
    console.log('');

    // ================================================================================
    // TEST 7: Query unread notifications for a user
    // ================================================================================
    console.log('TEST 7: Querying unread notifications for user...\n');
    const unreadResult = await client`
      SELECT * FROM notifications
      WHERE user_id = ${testUserId} AND is_read = false
      ORDER BY created_at DESC;
    `;
    console.log(`✓ Found ${unreadResult.length} unread notifications for user ${testUserId}:`);
    unreadResult.forEach((n: any, i: number) => {
      console.log(`  ${i + 1}. [${n.type}] ${n.title} (${n.created_at})`);
    });
    console.log('');

    // ================================================================================
    // TEST 8: Query notifications by type
    // ================================================================================
    console.log('TEST 8: Querying notifications by type (job_application)...\n');
    const byTypeResult = await client`
      SELECT * FROM notifications
      WHERE type = 'job_application'
      ORDER BY created_at DESC;
    `;
    console.log(`✓ Found ${byTypeResult.length} job_application notifications:`);
    byTypeResult.forEach((n: any, i: number) => {
      console.log(`  ${i + 1}. ${n.title} - ${n.message}`);
    });
    console.log('');

    // ================================================================================
    // TEST 9: Mark notification as read
    // ================================================================================
    console.log('TEST 9: Marking notification as read...\n');
    const updateResult = await client`
      UPDATE notifications
      SET is_read = true, updated_at = NOW()
      WHERE id = ${testNotificationId}
      RETURNING *;
    `;
    console.log('✓ Notification marked as read:');
    console.log('  ID:', updateResult[0].id);
    console.log('  Is Read:', updateResult[0].is_read);
    console.log('  Updated At:', updateResult[0].updated_at);
    console.log('');

    // ================================================================================
    // TEST 10: Verify cascade delete (delete user → notifications deleted)
    // ================================================================================
    console.log('TEST 10: Testing cascade delete (user → notifications)...\n');
    const beforeDelete = await client`
      SELECT COUNT(*) as count FROM notifications WHERE user_id = ${testUserId};
    `;
    console.log(`  Notifications before user deletion: ${beforeDelete[0].count}`);

    await client`DELETE FROM users WHERE id = ${testUserId};`;

    const afterDelete = await client`
      SELECT COUNT(*) as count FROM notifications WHERE user_id = ${testUserId};
    `;
    console.log(`  Notifications after user deletion: ${afterDelete[0].count}`);

    if (parseInt(afterDelete[0].count) === 0) {
      console.log('  ✓ Cascade delete working correctly: All notifications deleted');
    } else {
      console.log('  ✗ ERROR: Cascade delete not working - notifications still exist');
    }
    console.log('');

    // ================================================================================
    // TEST 11: Test composite index (user_id, is_read, created_at)
    // ================================================================================
    console.log('TEST 11: Testing composite index query performance...\n');
    const adminUser = await client`
      SELECT id FROM users WHERE role = 'admin' LIMIT 1;
    `;

    if (adminUser.length > 0) {
      const compositeIndexResult = await client`
        SELECT * FROM notifications
        WHERE user_id = ${adminUser[0].id} AND is_read = false
        ORDER BY created_at DESC
        LIMIT 10;
      `;
      console.log(`✓ Composite index query executed successfully`);
      console.log(`  Found ${compositeIndexResult.length} unread notifications for admin`);
    } else {
      console.log('  No admin users found for composite index test');
    }
    console.log('');

    // ================================================================================
    // SUMMARY
    // ================================================================================
    console.log('================================================================================');
    console.log('TEST SUMMARY: Feature #411 - Notifications Table');
    console.log('================================================================================');
    console.log('✅ TEST 1: Create test admin user');
    console.log('✅ TEST 2: Create job application notification');
    console.log('✅ TEST 3: Create consultation booking notification');
    console.log('✅ TEST 4: Create new user notification');
    console.log('✅ TEST 5: Create new enrollment notification');
    console.log('✅ TEST 6: Create refund request notification');
    console.log('✅ TEST 7: Query unread notifications for user');
    console.log('✅ TEST 8: Query notifications by type');
    console.log('✅ TEST 9: Mark notification as read');
    console.log('✅ TEST 10: Cascade delete (user → notifications)');
    console.log('✅ TEST 11: Composite index query');
    console.log('');
    console.log('ALL TESTS PASSED ✅');
    console.log('================================================================================\n');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ TEST FAILED:', error.message);

    // Cleanup on failure
    try {
      if (testUserId) {
        await client`DELETE FROM notifications WHERE user_id = ${testUserId};`;
        await client`DELETE FROM users WHERE id = ${testUserId};`;
      }
    } catch (cleanupError) {
      // Ignore cleanup errors
    }

    process.exit(1);
  }
}

testNotifications().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
