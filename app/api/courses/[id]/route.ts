import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs, lessons, modules, enrollments } from '@/lib/db/schema';
import { eq, asc, isNull, count } from 'drizzle-orm';

// Force rebuild
console.log('[Feature #321] courses/[id]/route.ts loaded -', new Date().toISOString());

/**
 * GET /api/courses/[id]
 *
 * Returns detailed information about a specific course including all lessons.
 * Used for the course details modal.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[Feature #321] API called for course:', id);

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid course ID format' },
        { status: 400 }
      );
    }

    // Get the course with program information
    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        durationMinutes: courses.durationMinutes,
        orderIndex: courses.orderIndex,
        level: courses.level,
        category: courses.category,
        language: courses.language,
        hasCertificate: courses.hasCertificate,
        learningOutcomes: courses.learningOutcomes, // Feature #321
        prerequisites: courses.prerequisites, // Feature #338: Course prerequisites
        programId: courses.programId,
        programTitle: programs.title,
        programDescription: programs.description,
        programThumbnailUrl: programs.thumbnailUrl,
        programInstructorAvatarUrl: programs.instructorAvatarUrl, // Feature #318: Instructor avatar
        programSelfPacedPrice: programs.selfPacedPrice,
        programInstructorLedPrice: programs.instructorLedPrice,
        programType: programs.type,
        programIsFeatured: programs.isFeatured,
        programWhatsIncluded: programs.whatsIncluded,
        // Feature #315: Discount fields
        programDiscountPercentage: programs.discountPercentage,
        programDiscountValidUntil: programs.discountValidUntil,
        // Feature #336: Rating fields
        averageRating: courses.averageRating,
        reviewCount: courses.reviewCount,
        // Feature #400: Individual course price
        price: courses.price,
        // Feature #339: Last updated date
        updatedAt: courses.updatedAt,
      })
      .from(courses)
      .innerJoin(programs, eq(courses.programId, programs.id))
      .where(eq(courses.id, id))
      .limit(1);

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Feature #319: Get modules with their lessons for this course
    const courseModules = await db
      .select({
        id: modules.id,
        title: modules.title,
        description: modules.description,
        orderIndex: modules.orderIndex,
      })
      .from(modules)
      .where(eq(modules.courseId, id))
      .orderBy(asc(modules.orderIndex));

    // Get all lessons for this course (both in modules and not in modules)
    const allLessons = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        content: lessons.content,
        videoUrl: lessons.videoUrl,
        durationMinutes: lessons.durationMinutes,
        orderIndex: lessons.orderIndex,
        resources: lessons.resources,
        moduleId: lessons.moduleId,
      })
      .from(lessons)
      .where(eq(lessons.courseId, id))
      .orderBy(asc(lessons.orderIndex));

    // Organize lessons by module
    const modulesWithLessons = courseModules.map(module => ({
      id: String(module.id),
      title: String(module.title),
      description: module.description ? String(module.description) : null,
      orderIndex: Number(module.orderIndex),
      lessons: allLessons
        .filter(l => l.moduleId === module.id)
        .map(l => ({
          id: String(l.id),
          title: String(l.title),
          content: String(l.content),
          videoUrl: l.videoUrl,
          durationMinutes: Number(l.durationMinutes),
          orderIndex: Number(l.orderIndex),
          resources: l.resources,
        })),
    }));

    // Lessons not in any module (backwards compatibility)
    const unassignedLessons = allLessons
      .filter(l => l.moduleId === null)
      .map(l => ({
        id: String(l.id),
        title: String(l.title),
        content: String(l.content),
        videoUrl: l.videoUrl,
        durationMinutes: Number(l.durationMinutes),
        orderIndex: Number(l.orderIndex),
        resources: l.resources,
      }));

    // Feature #335: Get enrollment count for this program (social proof)
    const [enrollmentData] = await db
      .select({ count: count() })
      .from(enrollments)
      .where(eq(enrollments.programId, course.programId));

    const enrollmentCount = Number(enrollmentData?.count || 0);

    const responseData = {
      id: String(course.id),
      title: String(course.title),
      description: String(course.description),
      durationMinutes: Number(course.durationMinutes),
      orderIndex: Number(course.orderIndex),
      level: String(course.level),
      category: String(course.category),
      language: String(course.language),
      hasCertificate: Boolean(course.hasCertificate),
      learningOutcomes: course.learningOutcomes, // Feature #321: Learning outcomes
      prerequisites: course.prerequisites, // Feature #338: Course prerequisites
      programId: String(course.programId),
      programTitle: String(course.programTitle),
      programDescription: String(course.programDescription),
      programThumbnailUrl: course.programThumbnailUrl,
      programInstructorAvatarUrl: course.programInstructorAvatarUrl, // Feature #318: Instructor avatar
      programSelfPacedPrice: String(course.programSelfPacedPrice),
      programInstructorLedPrice: String(course.programInstructorLedPrice),
      programType: String(course.programType),
      programIsFeatured: Boolean(course.programIsFeatured),
      programWhatsIncluded: course.programWhatsIncluded,
      // Feature #315: Discount information
      programDiscountPercentage: Number(course.programDiscountPercentage || 0),
      programDiscountValidUntil: course.programDiscountValidUntil ? String(course.programDiscountValidUntil) : null,
      // Feature #336: Rating information
      averageRating: Number(course.averageRating || 0),
      reviewCount: Number(course.reviewCount || 0),
      // Feature #400: Individual course price
      price: String(course.price || '0'),
      lessonCount: allLessons.length,
      // Feature #339: Last updated date
      updatedAt: course.updatedAt ? String(course.updatedAt) : null,
      // Feature #319: Modules with lessons
      modules: modulesWithLessons,
      // Unassigned lessons (backwards compatibility)
      lessons: unassignedLessons,
      // Feature #335: Enrollment count (social proof)
      enrollmentCount,
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching course:', error);
    return NextResponse.json(
      { error: 'Failed to fetch course' },
      { status: 500 }
    );
  }
}
