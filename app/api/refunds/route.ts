import { db } from '@/lib/db/drizzle';
import { refunds, orders, users } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, and } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Validation schema for refund request
const refundRequestSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  reason: z.string().min(10, 'Reason must be at least 10 characters').max(1000, 'Reason must be less than 1000 characters'),
});

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const validatedData = refundRequestSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validatedData.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { orderId, reason } = validatedData.data;

    // Fetch the order
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId),
      with: {
        user: {
          columns: {
            id: true,
            name: true,
            email: true,
          },
        },
        program: {
          columns: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Verify user owns this order
    if (order.userId !== user.id) {
      return NextResponse.json(
        { error: 'You can only request refunds for your own orders' },
        { status: 403 }
      );
    }

    // Check if order is completed (only completed orders can be refunded)
    if (order.status !== 'completed') {
      return NextResponse.json(
        { error: `Only completed orders can be refunded. Current status: ${order.status}` },
        { status: 400 }
      );
    }

    // Check if refund already exists for this order
    const existingRefund = await db.query.refunds.findFirst({
      where: eq(refunds.orderId, orderId),
    });

    if (existingRefund) {
      return NextResponse.json(
        { error: 'A refund request already exists for this order', status: existingRefund.status },
        { status: 409 }
      );
    }

    // Create refund request
    const [newRefund] = await db.insert(refunds).values({
      orderId,
      userId: user.id,
      amount: order.amount,
      reason,
      status: 'pending',
    }).returning();

    return NextResponse.json({
      success: true,
      refund: newRefund,
      message: 'Refund request submitted successfully. Please wait for admin approval.',
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating refund request:', error);
    return NextResponse.json(
      { error: 'Failed to create refund request' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve user's refund requests
export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Fetch user's refund requests
    const userRefunds = await db.query.refunds.findMany({
      where: eq(refunds.userId, user.id),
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
      },
      orderBy: (refunds, { desc }) => [desc(refunds.createdAt)],
    });

    return NextResponse.json({
      refunds: userRefunds,
    });

  } catch (error) {
    console.error('Error fetching refund requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch refund requests' },
      { status: 500 }
    );
  }
}
