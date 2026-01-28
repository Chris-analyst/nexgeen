import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { notifications, users } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { NextResponse } from 'next/server';

// GET /api/notifications - Fetch notifications for current user
export async function GET(request: Request) {
  const user = await getUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const limit = parseInt(searchParams.get('limit') || '20');

    // Build query conditions
    const conditions = unreadOnly
      ? and(eq(notifications.userId, user.id), eq(notifications.isRead, false))
      : eq(notifications.userId, user.id);

    // Fetch notifications
    const userNotifications = await db
      .select()
      .from(notifications)
      .where(conditions)
      .orderBy(desc(notifications.createdAt))
      .limit(limit);

    // Count unread notifications
    const unreadCount = await db
      .select({ count: notifications.id })
      .from(notifications)
      .where(and(eq(notifications.userId, user.id), eq(notifications.isRead, false)));

    return NextResponse.json({
      notifications: userNotifications,
      unreadCount: unreadCount.length,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// POST /api/notifications - Create a new notification
// Feature #420: In-app notification system for employer candidate interest
export async function POST(request: Request) {
  const user = await getUser();

  try {
    const body = await request.json();
    const { type, title, message, relatedEntityType, relatedEntityId } = body;

    // Validate required fields
    if (!type || !title || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: type, title, message' },
        { status: 400 }
      );
    }

    // Feature #420: Allow public users to create candidate_interest notifications
    // This enables employers to express interest without logging in
    if (type === 'candidate_interest') {
      // Find admin users to send the notification to
      const adminUsers = await db
        .select()
        .from(users)
        .where(eq(users.role, 'admin'))
        .limit(1);

      if (adminUsers.length === 0) {
        return NextResponse.json(
          { error: 'No admin users found to notify' },
          { status: 404 }
        );
      }

      const targetUserId = adminUsers[0].id;

      // Create the notification
      const [newNotification] = await db
        .insert(notifications)
        .values({
          userId: targetUserId,
          type,
          title,
          message,
          relatedEntityType: relatedEntityType || null,
          relatedEntityId: relatedEntityId || null,
          isRead: false,
        })
        .returning();

      return NextResponse.json({
        notification: newNotification,
        message: 'Notification created successfully',
      });
    }

    // For other notification types, user must be authenticated
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create the notification for authenticated user
    const [newNotification] = await db
      .insert(notifications)
      .values({
        userId: user.id,
        type,
        title,
        message,
        relatedEntityType: relatedEntityType || null,
        relatedEntityId: relatedEntityId || null,
        isRead: false,
      })
      .returning();

    return NextResponse.json({
      notification: newNotification,
      message: 'Notification created successfully',
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}
