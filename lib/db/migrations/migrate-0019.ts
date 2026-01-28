import { client } from '../drizzle';

async function runMigration() {
  console.log('Running Feature #411 migration: Create notifications table...\n');

  try {
    // Create notification_type enum
    console.log('1. Creating notification_type enum...');
    await client`
      DO $$ BEGIN
        CREATE TYPE notification_type AS ENUM (
          'job_application',
          'consultation_booking',
          'new_user',
          'new_enrollment',
          'new_inquiry',
          'refund_request',
          'system_alert',
          'other'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;
    console.log('✓ notification_type enum created\n');

    // Create notifications table
    console.log('2. Creating notifications table...');
    await client`
      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type notification_type NOT NULL DEFAULT 'other',
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        related_entity_type VARCHAR(50),
        related_entity_id UUID,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;
    console.log('✓ notifications table created\n');

    // Create indexes
    console.log('3. Creating indexes...');
    await client`CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON notifications(user_id);`;
    await client`CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications(is_read);`;
    await client`CREATE INDEX IF NOT EXISTS notifications_created_at_idx ON notifications(created_at DESC);`;
    await client`CREATE INDEX IF NOT EXISTS notifications_type_idx ON notifications(type);`;
    await client`CREATE INDEX IF NOT EXISTS notifications_user_read_idx ON notifications(user_id, is_read, created_at DESC);`;
    console.log('✓ All indexes created\n');

    // Add comments
    console.log('4. Adding table and column comments...');
    await client`COMMENT ON TABLE notifications IS 'Stores in-app notifications for admin users about important events like job applications, consultation bookings, new user registrations, etc.';`;
    await client`COMMENT ON COLUMN notifications.id IS 'Unique identifier for the notification';`;
    await client`COMMENT ON COLUMN notifications.user_id IS 'Reference to the user (admin) receiving the notification';`;
    await client`COMMENT ON COLUMN notifications.type IS 'Type of notification: job_application, consultation_booking, new_user, new_enrollment, new_inquiry, refund_request, system_alert, other';`;
    await client`COMMENT ON COLUMN notifications.title IS 'Short title/headline for the notification';`;
    await client`COMMENT ON COLUMN notifications.message IS 'Full message body with details about the notification';`;
    await client`COMMENT ON COLUMN notifications.related_entity_type IS 'Type of related entity (e.g., job, consultation, user, order)';`;
    await client`COMMENT ON COLUMN notifications.related_entity_id IS 'ID of the related entity for quick navigation';`;
    await client`COMMENT ON COLUMN notifications.is_read IS 'Whether the notification has been read by the user';`;
    await client`COMMENT ON COLUMN notifications.created_at IS 'Timestamp when the notification was created';`;
    await client`COMMENT ON COLUMN notifications.updated_at IS 'Timestamp when the notification was last updated (e.g., marked as read)';`;
    console.log('✓ Comments added\n');

    console.log('✅ Migration completed successfully!\n');

    // Verify table exists
    const result = await client`
      SELECT table_name, column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'notifications'
      ORDER BY ordinal_position;
    `;
    console.log('Table structure verification:');
    console.table(result);

  } catch (error: any) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration().then(() => {
  console.log('\n✅ Feature #411 migration complete!');
  process.exit(0);
}).catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
