import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, modules, lessons } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: courseId } = await params;

    // Get course
    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
      })
      .from(courses)
      .where(eq(courses.id, courseId));

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Get modules with lessons
    const courseModules = await db
      .select({
        id: modules.id,
        title: modules.title,
        description: modules.description,
        orderIndex: modules.orderIndex,
      })
      .from(modules)
      .where(eq(modules.courseId, courseId))
      .orderBy(modules.orderIndex);

    // Get lessons for each module
    const modulesWithLessons = await Promise.all(
      courseModules.map(async (module) => {
        const moduleLessons = await db
          .select({
            id: lessons.id,
            title: lessons.title,
            content: lessons.content,
            videoUrl: lessons.videoUrl,
            durationMinutes: lessons.durationMinutes,
            orderIndex: lessons.orderIndex,
            moduleId: lessons.moduleId,
          })
          .from(lessons)
          .where(eq(lessons.moduleId, module.id))
          .orderBy(lessons.orderIndex);

        return {
          ...module,
          lessons: moduleLessons,
        };
      })
    );

    // Get unassigned lessons (not in any module)
    const unassignedLessons = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        content: lessons.content,
        videoUrl: lessons.videoUrl,
        durationMinutes: lessons.durationMinutes,
        orderIndex: lessons.orderIndex,
        moduleId: lessons.moduleId,
      })
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.orderIndex);

    const filteredUnassigned = unassignedLessons.filter((lesson) => !lesson.moduleId);

    return NextResponse.json({
      course,
      modules: modulesWithLessons,
      unassignedLessons: filteredUnassigned,
    });
  } catch (error) {
    console.error('Error fetching course curriculum:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
