import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { modules, lessons } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; moduleId: string }> }
) {
  try {
    const user = await getUser();

    if (!user?.id || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { moduleId } = await params;

    // Delete all lessons in this module first
    await db.delete(lessons).where(eq(lessons.moduleId, moduleId));

    // Delete the module
    await db.delete(modules).where(eq(modules.id, moduleId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting module:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
