import { db } from '@/lib/db/drizzle';
import { refunds } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, desc } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    // Build where condition
    let whereCondition = undefined;
    if (status && ['pending', 'approved', 'rejected', 'processed'].includes(status)) {
      whereCondition = eq(refunds.status, status as 'pending' | 'approved' | 'rejected' | 'processed');
    }

    // Fetch all refund requests
    const allRefunds = await db.query.refunds.findMany({
      where: whereCondition,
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
      orderBy: (refunds, { desc }) => [desc(refunds.createdAt)],
    });

    return NextResponse.json({
      refunds: allRefunds,
      total: allRefunds.length,
    });

  } catch (error) {
    console.error('Error fetching refund requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch refund requests' },
      { status: 500 }
    );
  }
}
