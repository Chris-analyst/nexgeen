import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, programs } from '@/lib/db/schema';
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
