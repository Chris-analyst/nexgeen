import Stripe from 'stripe';
import { stripe } from '@/lib/payments/stripe';
import { NextRequest, NextResponse } from 'next/server';
import { eq, and } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users, orders, enrollments, programs, activityLogs, successTokens, consultations, courseEnrollments, courses } from '@/lib/db/schema';
import { randomBytes } from 'crypto';
import { requireWebhookAuth } from '@/lib/api/webhook-auth';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

/**
 * API Key Authentication for Webhooks
 * All webhook requests must include a valid API key in the Authorization header
 * Supported formats:
 *   - Authorization: Bearer whk_your_api_key_here
 *   - x-api-key: whk_your_api_key_here
 *
 * The API key is verified using timing-safe comparison against a hashed value
 * This prevents timing attacks and ensures secure webhook authentication
 */

/**
 * Handle successful checkout session - create enrollment
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log('Processing checkout session completed:', session.id);

  const userId = session.client_reference_id;
  const metadata = session.metadata;

  // Check if this is a consultation payment, course purchase, or program purchase
  const purchaseType = metadata?.type;

  if (purchaseType === 'consultation') {
    await handleConsultationPayment(session, userId, metadata);
  } else if (purchaseType === 'course') {
    await handleCoursePurchase(session, userId, metadata?.courseId);
  } else {
    await handleProgramPurchase(session, userId, metadata?.programId);
  }
}

/**
 * Handle consultation payment
 */
async function handleConsultationPayment(session: Stripe.Checkout.Session, userId: string | null, metadata: any) {
  console.log('Processing consultation payment:', session.id);

  if (!userId) {
    console.error('Missing userId in session');
    return;
  }

  try {
    // Extract consultation details from metadata
    const { topic, preferredDate, preferredTime, durationMinutes, notes } = metadata;

    if (!topic || !preferredDate || !preferredTime || !durationMinutes) {
      console.error('Missing consultation details in metadata');
      return;
    }

    // Verify user exists
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      console.error('User not found:', userId);
      return;
    }

    // Create consultation record
    const [consultation] = await db
      .insert(consultations)
      .values({
        userId: userId,
        type: 'student',
        topic,
        preferredDate,
        preferredTime,
        durationMinutes: parseInt(durationMinutes),
        notes: notes || null,
        status: 'pending',
        paymentId: session.payment_intent as string,
      })
      .returning();

    console.log('✅ Consultation created:', consultation.id);

    // Log activity
    await db.insert(activityLogs).values({
      userId: userId,
      action: 'CONSULTATION_BOOKED',
      entityType: 'consultation',
      entityId: consultation.id,
      metadata: {
        topic,
        durationMinutes,
        paymentAmount: session.amount_total ? (session.amount_total / 100).toString() : '0',
        stripeSessionId: session.id,
      },
    });

    console.log('✅ Activity logged for consultation');
  } catch (error) {
    console.error('Error processing consultation payment:', error);
    throw error;
  }
}

/**
 * Handle program purchase
 */
async function handleProgramPurchase(session: Stripe.Checkout.Session, userId: string | null, programId: string | undefined) {
  console.log('Processing program purchase:', session.id);

  if (!userId || !programId) {
    console.error('Missing userId or programId in session metadata');
    return;
  }

  try {
    // 1. Verify user exists
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      console.error('User not found:', userId);
      return;
    }

    // 2. Verify program exists
    const program = await db
      .select()
      .from(programs)
      .where(eq(programs.id, programId))
      .limit(1);

    if (program.length === 0) {
      console.error('Program not found:', programId);
      return;
    }

    // 3. Try to create enrollment record (with unique constraint protection)
    let enrollment;
    try {
      [enrollment] = await db
        .insert(enrollments)
        .values({
          userId: userId,
          programId: programId,
          status: 'active',
          progressPercentage: 0,
          enrolledAt: new Date(),
        })
        .returning();

      console.log('✅ Enrollment created:', enrollment.id);
    } catch (error: any) {
      // Handle race condition: unique constraint violation means enrollment was already created
      if (error.code === '23505' || error.message?.includes('unique constraint')) {
        console.log('ℹ️ Enrollment already exists (concurrent request handled gracefully)');

        // Fetch the existing enrollment
        const existingEnrollments = await db
          .select()
          .from(enrollments)
          .where(and(
            eq(enrollments.userId, userId),
            eq(enrollments.programId, programId)
          ))
          .limit(1);

        if (existingEnrollments.length > 0) {
          enrollment = existingEnrollments[0];
        } else {
          console.error('❌ Failed to fetch existing enrollment after unique constraint error');
          return;
        }
      } else {
        // Some other error occurred
        console.error('❌ Error creating enrollment:', error);
        throw error;
      }
    }

    // 5. Create order record (only if enrollment was just created, not if it already existed)
    const paymentIntent = session.payment_intent as string;
    const amount = session.amount_total ? (session.amount_total / 100).toString() : '0';

    // Check if order already exists (race condition detection)
    const existingOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.stripePaymentIntentId, paymentIntent))
      .limit(1);

    if (existingOrders.length > 0) {
      console.log('ℹ️ Order already exists for this payment (concurrent webhook handled)');
      return;
    }

    await db.insert(orders).values({
      userId: userId,
      programId: programId,
      amount: amount,
      currency: session.currency || 'usd',
      stripePaymentIntentId: paymentIntent,
      status: 'completed',
    });

    console.log('✅ Order created');

    // 6. Log activity
    await db.insert(activityLogs).values({
      userId: userId,
      action: 'ENROLLMENT_CREATED',
      entityType: 'enrollment',
      entityId: enrollment.id,
      metadata: {
        programId: programId,
        programTitle: program[0].title,
        paymentAmount: amount,
        stripeSessionId: session.id,
      },
    });

    console.log('✅ Activity logged');

    // 7. Create one-time success token (prevents form resubmission)
    // Token expires in 24 hours
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 24);

    const successToken = randomBytes(32).toString('hex');
    await db.insert(successTokens).values({
      token: successToken,
      userId: userId,
      enrollmentId: enrollment.id,
      stripeSessionId: session.id,
      consumed: false,
      expiresAt: tokenExpiry,
    });

    console.log('✅ Success token created:', successToken.substring(0, 16) + '...' + successToken.substring(successToken.length - 8));
  } catch (error) {
    console.error('Error processing checkout session:', error);
    throw error;
  }
}

/**
 * Handle course purchase - Feature #398
 */
async function handleCoursePurchase(session: Stripe.Checkout.Session, userId: string | null, courseId: string | undefined) {
  console.log('Processing course purchase:', session.id);

  if (!userId || !courseId) {
    console.error('Missing userId or courseId in session metadata');
    return;
  }

  try {
    // 1. Verify user exists
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      console.error('User not found:', userId);
      return;
    }

    // 2. Verify course exists and get program info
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
      console.error('Course not found:', courseId);
      return;
    }

    const { course, program } = courseData[0];

    // 3. Try to create course enrollment record (with unique constraint protection)
    let courseEnrollment;
    try {
      [courseEnrollment] = await db
        .insert(courseEnrollments)
        .values({
          userId: userId,
          courseId: courseId,
          progressPercentage: 0,
          enrolledAt: new Date(),
        })
        .returning();

      console.log('✅ Course enrollment created:', courseEnrollment.id);
    } catch (error: any) {
      // Handle race condition: unique constraint violation means enrollment was already created
      if (error.code === '23505' || error.message?.includes('unique constraint')) {
        console.log('ℹ️ Course enrollment already exists (concurrent request handled gracefully)');

        // Fetch the existing enrollment
        const existingEnrollments = await db
          .select()
          .from(courseEnrollments)
          .where(and(
            eq(courseEnrollments.userId, userId),
            eq(courseEnrollments.courseId, courseId)
          ))
          .limit(1);

        if (existingEnrollments.length > 0) {
          courseEnrollment = existingEnrollments[0];
        } else {
          console.error('❌ Failed to fetch existing enrollment after unique constraint error');
          return;
        }
      } else {
        // Some other error occurred
        console.error('❌ Error creating course enrollment:', error);
        throw error;
      }
    }

    // 4. Log activity
    await db.insert(activityLogs).values({
      userId: userId,
      action: 'COURSE_ENROLLMENT_CREATED',
      entityType: 'course_enrollment',
      entityId: courseEnrollment.id,
      metadata: {
        courseId: courseId,
        courseTitle: course.title,
        programId: program.id,
        programTitle: program.title,
        paymentAmount: session.amount_total ? (session.amount_total / 100).toString() : '0',
        stripeSessionId: session.id,
      },
    });

    console.log('✅ Activity logged for course enrollment');

    // 5. Create one-time success token (prevents form resubmission)
    // Token expires in 24 hours
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 24);

    const successToken = randomBytes(32).toString('hex');
    await db.insert(successTokens).values({
      token: successToken,
      userId: userId,
      enrollmentId: courseEnrollment.id,
      stripeSessionId: session.id,
      consumed: false,
      expiresAt: tokenExpiry,
    });

    console.log('✅ Success token created for course:', successToken.substring(0, 16) + '...' + successToken.substring(successToken.length - 8));
  } catch (error) {
    console.error('Error processing course purchase:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  // Step 1: API Key Authentication (prevents unauthorized webhook requests)
  const authError = await requireWebhookAuth(request);
  if (authError) {
    return authError; // Returns 401 Unauthorized
  }

  // Step 2: Stripe Signature Verification (prevents webhook spoofing)
  const payload = await request.text();
  const signature = request.headers.get('stripe-signature') as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed.', err);
    return NextResponse.json(
      { error: 'Webhook signature verification failed.' },
      { status: 400 }
    );
  }

  console.log('Received webhook event:', event.type);

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutSessionCompleted(session);
      break;
    case 'checkout.session.expired':
      const expiredSession = event.data.object as Stripe.Checkout.Session;
      console.log('Checkout session expired:', expiredSession.id);
      // Session expired - user will be redirected to cancel page by Stripe
      break;
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object as Stripe.PaymentIntent;
      console.log('Payment failed:', failedPayment.id);
      // Payment failed - user can try again
      break;
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      // Subscription events - not used for one-time program purchases
      console.log('Subscription event received (not used for programs)');
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
