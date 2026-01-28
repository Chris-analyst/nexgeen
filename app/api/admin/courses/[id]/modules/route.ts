import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { modules, lessons } from '@/lib/db/schema';
import { eq, count } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    if (!user?.id || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: courseId } = await params;
    const body = await request.json();
    const { title, description } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // Get order index
    const [result] = await db
      .select({ count: count() })
      .from(modules)
      .where(eq(modules.courseId, courseId));

    const orderIndex = result?.count || 0;

    // Create module
    const [newModule] = await db
      .insert(modules)
      .values({
        courseId,
        title,
        description: description || null,
        orderIndex,
      })
      .returning();

    return NextResponse.json({ module: newModule });
  } catch (error) {
    console.error('Error creating module:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
