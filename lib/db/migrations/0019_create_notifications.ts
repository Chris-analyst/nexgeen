import { sql } from 'drizzle-orm';
import { pgTable, pgEnum, uuid, varchar, text, boolean, timestamp, index } from 'drizzle-orm/pg-core';

// Feature #411: Create admin notifications table

// Create notification_type enum
export const notificationTypeEnum = pgEnum('notification_type', [
  'job_application',
  'consultation_booking',
  'new_user',
  'new_enrollment',
  'new_inquiry',
  'refund_request',
  'system_alert',
  'other',
]);

// Create notifications table
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: notificationTypeEnum('type').notNull().default('other'),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  relatedEntityType: varchar('related_entity_type', { length: 50 }),
  relatedEntityId: uuid('related_entity_id'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('notifications_user_id_idx').on(table.userId),
  isReadIdx: index('notifications_is_read_idx').on(table.isRead),
  createdAtIdx: index('notifications_created_at_idx').on(sql`${table.created_at} DESC`),
  typeIdx: index('notifications_type_idx').on(table.type),
  userReadIdx: index('notifications_user_read_idx').on(table.userId, table.isRead, sql`${table.created_at} DESC`),
}));

// TypeScript types
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

// Import users table reference (avoid circular dependency)
// This will be merged with the main schema file
