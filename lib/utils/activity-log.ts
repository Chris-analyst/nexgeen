import { db } from '@/lib/db/drizzle';
import { activityLogs, type NewActivityLog } from '@/lib/db/schema';

/**
 * Log an activity to the activity_logs table for audit purposes.
 *
 * This utility function is used to track admin actions and other important
 * events for security auditing and compliance.
 *
 * @param userId - The ID of the user performing the action (optional for system events)
 * @param action - The action being performed (e.g., 'program_deleted', 'user_created')
 * @param entityType - The type of entity affected (e.g., 'program', 'user', 'course')
 * @param entityId - The ID of the entity affected
 * @param metadata - Additional metadata about the action (optional)
 */
export async function logActivity(
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Record<string, any>
): Promise<void> {
  const newActivity: NewActivityLog = {
    userId,
    action,
    entityType,
    entityId,
    metadata: metadata || {},
  };

  await db.insert(activityLogs).values(newActivity);
}

/**
 * Admin activity logging helper - logs admin actions for audit.
 *
 * This is a convenience function specifically for admin actions that must
 * be logged for security and compliance purposes.
 *
 * @param adminUserId - The ID of the admin user performing the action
 * @param action - The admin action being performed
 * @param entityType - The type of entity affected
 * @param entityId - The ID of the entity affected
 * @param metadata - Additional metadata about the action
 */
export async function logAdminAction(
  adminUserId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Record<string, any>
): Promise<void> {
  return logActivity(adminUserId, action, entityType, entityId, metadata);
}
