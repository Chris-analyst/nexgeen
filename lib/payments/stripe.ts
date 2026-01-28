import Stripe from 'stripe';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { enrollments, courseEnrollments, courses, programs } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-04-30.basil'
});

/**
 * Create a Stripe checkout session for program purchase
 * @param programId - The ID of the program being purchased
 * @param priceId - The Stripe price ID for the program
 * @returns The checkout session URL
 */
export async function createProgramCheckoutSession({
  programId,
  priceId
}: {
  programId: string;
  priceId: string;
}) {
  const user = await getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  // Check if user is already enrolled in this program
  const existingEnrollment = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, user.id),
        eq(enrollments.programId, programId)
      )
    )
    .limit(1);

  if (existingEnrollment.length > 0) {
    throw new Error('You are already enrolled in this program');
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const session = await stripe.checkout.sessions.create({
    customer_email: user.email,
    client_reference_id: user.id,
    mode: 'payment', // One-time payment for programs
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    metadata: {
      programId: programId,
      userId: user.id,
    },
    success_url: `${baseUrl}/api/stripe/checkout?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/programs/cancel`,
  });

  return session.url;
}

export async function createCustomerPortalSession(team: any) {
  // TODO: Implement customer portal for program payments
  throw new Error('Customer portal not implemented for program-based payments');
}

export async function handleSubscriptionChange(
  subscription: Stripe.Subscription
) {
  // TODO: Implement webhook handler for program subscriptions
  console.log('Subscription change webhook received:', subscription.id);
}

export async function getStripePrices() {
  const prices = await stripe.prices.list({
    expand: ['data.product'],
    active: true,
    type: 'recurring'
  });

  return prices.data.map((price) => ({
    id: price.id,
    productId:
      typeof price.product === 'string' ? price.product : price.product.id,
    unitAmount: price.unit_amount,
    currency: price.currency,
    interval: price.recurring?.interval,
    trialPeriodDays: price.recurring?.trial_period_days
  }));
}

export async function getStripeProducts() {
  const products = await stripe.products.list({
    active: true,
    expand: ['data.default_price']
  });

  return products.data.map((product) => ({
    id: product.id,
    name: product.name,
    description: product.description,
    defaultPriceId:
      typeof product.default_price === 'string'
        ? product.default_price
        : product.default_price?.id
  }));
}

/**
 * Create a Stripe checkout session for consultation booking
 * @param consultationData - The consultation booking details
 * @returns The checkout session URL
 */
export async function createConsultationCheckoutSession({
  topic,
  preferredDate,
  preferredTime,
  durationMinutes,
  notes,
}: {
  topic: string;
  preferredDate: string;
  preferredTime: string;
  durationMinutes: number;
  notes?: string | null;
}) {
  const user = await getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  // Calculate price based on duration (30min = $50, 60min = $90)
  const priceInCents = durationMinutes === 30 ? 5000 : 9000;
  const productName = durationMinutes === 30 ? '30-Minute Consultation' : '60-Minute Consultation';

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // Create a price object dynamically for the consultation
  const priceData = {
    currency: 'usd',
    unit_amount: priceInCents,
    product_data: {
      name: productName,
      description: `Topic: ${topic}`,
    },
  };

  const session = await stripe.checkout.sessions.create({
    customer_email: user.email,
    client_reference_id: user.id,
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: priceData,
        quantity: 1,
      },
    ],
    metadata: {
      type: 'consultation',
      userId: user.id,
      topic,
      preferredDate,
      preferredTime,
      durationMinutes: durationMinutes.toString(),
      notes: notes || '',
    },
    success_url: `${baseUrl}/consultations/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/programs/cancel?type=consultation`,
  });

  return session.url;
}

/**
 * Create a Stripe checkout session for individual course purchase
 * @param courseId - The ID of the course being purchased
 * @returns The checkout session URL
 */
export async function createCourseCheckoutSession({
  courseId,
}: {
  courseId: string;
}) {
  const user = await getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  // Get course details with program information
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

  // Check if course has a price set
  const coursePrice = parseFloat(course.price as any);
  if (coursePrice <= 0) {
    throw new Error('This course is not available for individual purchase');
  }

  // Check if user is already enrolled in this course
  const existingCourseEnrollment = await db
    .select()
    .from(courseEnrollments)
    .where(
      and(
        eq(courseEnrollments.userId, user.id),
        eq(courseEnrollments.courseId, courseId)
      )
    )
    .limit(1);

  if (existingCourseEnrollment.length > 0) {
    throw new Error('You are already enrolled in this course');
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const priceInCents = Math.round(coursePrice * 100);

  const session = await stripe.checkout.sessions.create({
    customer_email: user.email,
    client_reference_id: user.id,
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: priceInCents,
          product_data: {
            name: course.title,
            description: `Individual course from ${program.title}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      type: 'course',
      courseId: courseId,
      programId: program.id,
      userId: user.id,
    },
    success_url: `${baseUrl}/courses/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/programs/${program.id}?cancelled=course`,
  });

  return session.url;
}
