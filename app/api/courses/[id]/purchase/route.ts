import { NextRequest, NextResponse } from 'next/server';
import { createCourseCheckoutSession } from '@/lib/payments/stripe';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Create Stripe checkout session for the course
    const checkoutUrl = await createCourseCheckoutSession({ courseId });

    return NextResponse.json({ checkoutUrl }, { status: 200 });
  } catch (error: any) {
    console.error('Failed to create course checkout:', error);

    // Return specific error messages
    if (error.message === 'User not authenticated') {
      return NextResponse.json(
        { error: 'You must be logged in to purchase a course' },
        { status: 401 }
      );
    }

    if (error.message === 'Course not found') {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    if (error.message === 'This course is not available for individual purchase') {
      return NextResponse.json(
        { error: 'This course is not available for individual purchase' },
        { status: 400 }
      );
    }

    if (error.message === 'You are already enrolled in this course') {
      return NextResponse.json(
        { error: 'You are already enrolled in this course' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
