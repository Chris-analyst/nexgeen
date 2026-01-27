import { db } from '@/lib/db/drizzle';
import { refunds, orders, enrollments } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import Stripe from 'stripe';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

// Validation schema for refund approval/rejection
const refundActionSchema = z.object({
  action: z.enum(['approve', 'reject']),
  adminNotes: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get authenticated user
    const user = await getUser();

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Fetch refund with order details
    const refund = await db.query.refunds.findFirst({
      where: eq(refunds.id, id),
      with: {
        order: true,
        user: {
          columns: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!refund) {
      return NextResponse.json(
        { error: 'Refund request not found' },
        { status: 404 }
      );
    }

    // Check if already processed
    if (refund.status !== 'pending') {
      return NextResponse.json(
        { error: `Refund already ${refund.status}` },
        { status: 400 }
      );
    }

    // Parse request body
    const body = await request.json();
    const validatedData = refundActionSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validatedData.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { action, adminNotes } = validatedData.data;

    if (action === 'reject') {
      // Reject refund
      const [updatedRefund] = await db.update(refunds)
        .set({
          status: 'rejected',
          adminNotes: adminNotes || null,
          updatedAt: new Date(),
        })
        .where(eq(refunds.id, id))
        .returning();

      return NextResponse.json({
        success: true,
        refund: updatedRefund,
        message: 'Refund request rejected',
      });
    }

    if (action === 'approve') {
      // Process refund with Stripe
      if (!refund.order.stripePaymentIntentId) {
        return NextResponse.json(
          { error: 'No Stripe payment intent found for this order' },
          { status: 400 }
        );
      }

      try {
        // Create refund in Stripe
        const stripeRefund = await stripe.refunds.create({
          payment_intent: refund.order.stripePaymentIntentId,
          amount: Math.round(parseFloat(refund.amount) * 100), // Convert to cents
          reason: 'requested_by_customer',
          metadata: {
            refund_id: refund.id,
            order_id: refund.orderId,
            user_id: refund.userId,
          },
        });

        // Update refund status to 'processed'
        const [updatedRefund] = await db.update(refunds)
          .set({
            status: 'processed',
            adminNotes: adminNotes || null,
            stripeRefundId: stripeRefund.id,
            processedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(refunds.id, id))
          .returning();

        // Update order status to 'refunded'
        await db.update(orders)
          .set({
            status: 'refunded',
          })
          .where(eq(orders.id, refund.orderId));

        // Cancel associated enrollment if exists
        const enrollment = await db.query.enrollments.findFirst({
          where: eq(enrollments.userId, refund.userId),
        });

        if (enrollment && enrollment.programId === refund.order.programId) {
          await db.update(enrollments)
            .set({
              status: 'cancelled',
            })
            .where(eq(enrollments.id, enrollment.id));
        }

        return NextResponse.json({
          success: true,
          refund: updatedRefund,
          stripeRefundId: stripeRefund.id,
          message: 'Refund processed successfully',
        });

      } catch (stripeError) {
        console.error('Stripe refund error:', stripeError);

        // Update refund status to show processing failed
        await db.update(refunds)
          .set({
            status: 'approved', // Mark as approved but not processed
            adminNotes: `Stripe processing failed: ${stripeError instanceof Error ? stripeError.message : 'Unknown error'}`,
            updatedAt: new Date(),
          })
          .where(eq(refunds.id, id));

        return NextResponse.json(
          { error: 'Failed to process refund with Stripe', details: stripeError instanceof Error ? stripeError.message : 'Unknown error' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error updating refund request:', error);
    return NextResponse.json(
      { error: 'Failed to update refund request' },
      { status: 500 }
    );
  }
}

// GET endpoint to fetch single refund details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;

    const refund = await db.query.refunds.findFirst({
      where: eq(refunds.id, id),
      with: {
        order: {
          with: {
            program: {
              columns: {
                id: true,
                title: true,
              },
            },
          },
        },
        user: {
          columns: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!refund) {
      return NextResponse.json(
        { error: 'Refund request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ refund });

  } catch (error) {
    console.error('Error fetching refund request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch refund request' },
      { status: 500 }
    );
  }
}
