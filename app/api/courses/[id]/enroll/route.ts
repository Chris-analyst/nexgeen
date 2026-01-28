import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs, courseEnrollments } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: courseId } = await params;

    // Get course with program info
    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        price: courses.price,
        programId: courses.programId,
        programTitle: programs.title,
        programSelfPacedPrice: programs.selfPacedPrice,
        programDiscountPercentage: programs.discountPercentage,
      })
      .from(courses)
      .innerJoin(programs, eq(courses.programId, programs.id))
      .where(eq(courses.id, courseId));

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Check if already enrolled
    const [existingEnrollment] = await db
      .select()
      .from(courseEnrollments)
      .where(eq(courseEnrollments.courseId, courseId))
      .limit(1);

    if (existingEnrollment) {
      return NextResponse.json({ error: 'Already enrolled in this course' }, { status: 400 });
    }

    // Calculate potential savings
    const coursePrice = Number(course.price);
    const programPrice = Number(course.programSelfPacedPrice);
    const savingsPercentage = course.programDiscountPercentage || 0;

    return NextResponse.json({
      course: {
        id: course.id,
        title: course.title,
        price: coursePrice,
      },
      program: {
        id: course.programId,
        title: course.programTitle,
        price: programPrice,
        discountPercentage: savingsPercentage,
      },
      savings: {
        percentage: savingsPercentage,
        amount: programPrice * (1 - savingsPercentage / 100) - coursePrice,
      },
      checkoutUrl: `/api/checkout/course/${courseId}`,
    });
  } catch (error) {
    console.error('Error preparing course enrollment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
