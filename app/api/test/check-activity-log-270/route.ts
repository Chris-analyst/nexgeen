import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { activityLogs } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';

// Test endpoint to check activity logs for Feature #270 regression test
export async function GET(request: NextRequest) {
  try {
    // Get the most recent program_deleted log
    const logs = await db.select()
      .from(activityLogs)
      .where(eq(activityLogs.action, 'program_deleted'))
      .orderBy(desc(activityLogs.createdAt))
      .limit(1);

    if (logs.length === 0) {
      return NextResponse.json({
        error: 'No program_deleted logs found',
        logs: []
      });
    }

    const log = logs[0];
    return NextResponse.json({
      success: true,
      log: {
        id: log.id,
        userId: log.userId,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        metadata: log.metadata,
        createdAt: log.createdAt
      }
    });
  } catch (error) {
    console.error('Error checking activity logs:', error);
    return NextResponse.json({ error: 'Failed to check activity logs' }, { status: 500 });
  }
}
