import { eq, and, lt } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, programs, successTokens } from '@/lib/db/schema';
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
    const programId = session.metadata?.programId;

    if (!userId || !programId) {
      throw new Error('Missing userId or programId in session');
    }

    // Get user and program details
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new Error('User not found');
    }

    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.id, programId))
      .limit(1);

    if (!program) {
      throw new Error('Program not found');
    }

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
        // (user is using back/forward buttons, just show success page)
        await setSession(user);
        const successUrl = new URL('/programs/success', request.url);
        successUrl.searchParams.set('program', program.title);
        successUrl.searchParams.set('session_id', sessionId);
        return NextResponse.redirect(successUrl.toString());
      }

      // No token found - enrollment might not be ready yet (webhook still processing)
      // Redirect to a "processing" page or show a message
      console.log('No success token found yet, webhook might still be processing');
      return NextResponse.redirect(
        new URL('/programs/processing?session_id=' + sessionId, request.url)
      );
    }

    // Check if token is expired
    if (tokenRecord.expiresAt < now) {
      console.log('Success token expired');
      return NextResponse.redirect(
        new URL('/programs/error?message=' + encodeURIComponent('Your session has expired. Please contact support.'), request.url)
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

    // Redirect to a success page with program details
    const successUrl = new URL('/programs/success', request.url);
    successUrl.searchParams.set('program', program.title);
    successUrl.searchParams.set('session_id', sessionId);

    return NextResponse.redirect(successUrl.toString());
  } catch (error) {
    console.error('Error handling successful checkout:', error);
    return NextResponse.redirect(
      new URL('/programs/error?message=' + encodeURIComponent('Payment successful but enrollment failed. Please contact support.'), request.url)
    );
  }
}
