import { eq, and } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users, courseEnrollments, courses, successTokens, programs } from '@/lib/db/schema';
import { setSession } from '@/lib/auth/session';
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/payments/stripe';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.redirect(new URL('/programs', request.url));
  }

  try {
    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent'],
    });

    const userId = session.client_reference_id;
    const courseId = session.metadata?.courseId;

    if (!userId || !courseId) {
      throw new Error('Missing userId or courseId in session');
    }

    // Get user and course details
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new Error('User not found');
    }

    const courseData = await db
      .select({
        course: courses,
        program: programs,
      })
      .from(courses)
      .innerJoin(programs, eq(courses.programId, programs.id))
      .where(eq(courses.id, courseId))
      .limit(1);

    if (courseData.length === 0) {
      throw new Error('Course not found');
    }

    const { course, program } = courseData[0];

    // Find and consume the success token (prevents resubmission)
    const now = new Date();
    const [tokenRecord] = await db
      .select()
      .from(successTokens)
      .where(
        and(
          eq(successTokens.stripeSessionId, sessionId),
          eq(successTokens.userId, userId),
          eq(successTokens.consumed, false)
        )
      )
      .limit(1);

    if (!tokenRecord) {
      // Check if there's an already consumed token (means this was already used)
      const [consumedToken] = await db
        .select()
        .from(successTokens)
        .where(
          and(
            eq(successTokens.stripeSessionId, sessionId),
            eq(successTokens.userId, userId),
            eq(successTokens.consumed, true)
          )
        )
        .limit(1);

      if (consumedToken) {
        // Token was already consumed - redirect to success page anyway
        await setSession(user);
        const successUrl = new URL('/courses/success', request.url);
        successUrl.searchParams.set('course', course.title);
        successUrl.searchParams.set('program', program.title);
        successUrl.searchParams.set('session_id', sessionId);
        return NextResponse.redirect(successUrl.toString());
      }

      // No token found - enrollment might not be ready yet (webhook still processing)
      console.log('No success token found yet, webhook might still be processing');
      return NextResponse.redirect(
        new URL('/courses/processing?session_id=' + sessionId, request.url)
      );
    }

    // Check if token is expired
    if (tokenRecord.expiresAt < now) {
      console.log('Success token expired');
      return NextResponse.redirect(
        new URL('/courses/error?message=' + encodeURIComponent('Your session has expired. Please contact support.'), request.url)
      );
    }

    // Mark token as consumed (prevents resubmission)
    await db
      .update(successTokens)
      .set({
        consumed: true,
        consumedAt: new Date(),
      })
      .where(eq(successTokens.id, tokenRecord.id));

    console.log('✅ Success token consumed:', tokenRecord.token.substring(0, 16) + '...' + tokenRecord.token.substring(tokenRecord.token.length - 8));

    // Set session and redirect to success page
    await setSession(user);

    // Redirect to a success page with course details
    const successUrl = new URL('/courses/success', request.url);
    successUrl.searchParams.set('course', course.title);
    successUrl.searchParams.set('program', program.title);
    successUrl.searchParams.set('session_id', sessionId);

    return NextResponse.redirect(successUrl.toString());
  } catch (error) {
    console.error('Error handling successful checkout:', error);
    return NextResponse.redirect(
      new URL('/courses/error?message=' + encodeURIComponent('Payment successful but enrollment failed. Please contact support.'), request.url)
    );
  }
}
