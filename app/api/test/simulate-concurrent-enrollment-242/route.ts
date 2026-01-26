import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, orders } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, programId, stripeSessionId, paymentIntentId, requestId } = body;

    console.log(`\n[Request #${requestId}] Processing concurrent enrollment attempt...`);

    // Simulate what the webhook does - try to create enrollment
    let enrollment;
    let enrollmentCreated = false;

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

      enrollmentCreated = true;
      console.log(`[Request #${requestId}] ✅ Enrollment created:`, enrollment.id);
    } catch (error: any) {
      // Handle race condition: unique constraint violation
      if (error.code === '23505' || error.message?.includes('unique constraint')) {
        console.log(`[Request #${requestId}] ℹ️ Enrollment already exists (race condition detected)`);

        // Fetch existing enrollment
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
          enrollmentCreated = false;
        } else {
          return NextResponse.json(
            { error: 'Failed to fetch existing enrollment' },
            { status: 500 }
          );
        }
      } else {
        console.error(`[Request #${requestId}] ❌ Error creating enrollment:`, error);
        throw error;
      }
    }

    // Try to create order (only if enrollment was just created)
    if (enrollmentCreated) {
      // Check if order already exists
      const existingOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.stripePaymentIntentId, paymentIntentId))
        .limit(1);

      if (existingOrders.length > 0) {
        console.log(`[Request #${requestId}] ℹ️ Order already exists (concurrent request)`);
        return NextResponse.json({
          success: true,
          requestId,
          enrollmentId: enrollment.id,
          message: 'Enrollment already existed, no duplicate order created',
        });
      }

      await db.insert(orders).values({
        userId: userId,
        programId: programId,
        amount: '99.99',
        currency: 'usd',
        stripePaymentIntentId: paymentIntentId,
        status: 'completed',
      });

      console.log(`[Request #${requestId}] ✅ Order created`);
    }

    return NextResponse.json({
      success: true,
      requestId,
      enrollmentId: enrollment.id,
      enrollmentCreated,
      message: enrollmentCreated
        ? 'Enrollment and order created successfully'
        : 'Enrollment already existed (handled gracefully)',
    });
  } catch (error) {
    console.error('[Test API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
