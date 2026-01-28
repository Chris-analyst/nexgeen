-- Feature #411: Create admin notifications table
-- Create notification_type enum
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

-- Create notifications table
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

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON notifications(user_id);
CREATE INDEX IF NOT EXISTS notifications_is_read_idx ON notifications(is_read);
CREATE INDEX IF NOT EXISTS notifications_created_at_idx ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS notifications_type_idx ON notifications(type);
CREATE INDEX IF NOT EXISTS notifications_user_read_idx ON notifications(user_id, is_read, created_at DESC);

-- Add table comment
COMMENT ON TABLE notifications IS 'Stores in-app notifications for admin users about important events like job applications, consultation bookings, new user registrations, etc.';

-- Add column comments
COMMENT ON COLUMN notifications.id IS 'Unique identifier for the notification';
COMMENT ON COLUMN notifications.user_id IS 'Reference to the user (admin) receiving the notification';
COMMENT ON COLUMN notifications.type IS 'Type of notification: job_application, consultation_booking, new_user, new_enrollment, new_inquiry, refund_request, system_alert, other';
COMMENT ON COLUMN notifications.title IS 'Short title/headline for the notification';
COMMENT ON COLUMN notifications.message IS 'Full message body with details about the notification';
COMMENT ON COLUMN notifications.related_entity_type IS 'Type of related entity (e.g., job, consultation, user, order)';
COMMENT ON COLUMN notifications.related_entity_id IS 'ID of the related entity for quick navigation';
COMMENT ON COLUMN notifications.is_read IS 'Whether the notification has been read by the user';
COMMENT ON COLUMN notifications.created_at IS 'Timestamp when the notification was created';
COMMENT ON COLUMN notifications.updated_at IS 'Timestamp when the notification was last updated (e.g., marked as read)';

-- Add check constraint to ensure user_id references admin users only (optional enforcement at DB level)
-- Note: This uses a subquery which may have performance implications, consider application-level validation
-- ALTER TABLE notifications ADD CONSTRAINT check_user_is_admin CHECK (
--   EXISTS (SELECT 1 FROM users WHERE users.id = notifications.user_id AND users.role = 'admin')
-- );
