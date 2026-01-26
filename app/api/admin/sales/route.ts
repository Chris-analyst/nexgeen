import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { orders } from '@/lib/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/session';

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication using session cookie
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(sessionCookie.value);

    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const preset = searchParams.get('preset');

    // Build date filter conditions
    let dateFilter = undefined;

    if (preset === 'last30days') {
      // Last 30 days from today (end of day for inclusivity)
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(today.getDate() - 30);
      thirtyDaysAgo.setHours(0, 0, 0, 0);

      dateFilter = and(
        gte(orders.createdAt, thirtyDaysAgo),
        lte(orders.createdAt, today)
      );
    } else if (preset === 'last7days') {
      // Last 7 days
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      dateFilter = and(
        gte(orders.createdAt, sevenDaysAgo),
        lte(orders.createdAt, today)
      );
    } else if (preset === 'today') {
      // Today only
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      dateFilter = and(
        gte(orders.createdAt, startOfToday),
        lte(orders.createdAt, today)
      );
    } else if (startDate && endDate) {
      // Custom date range - parse as dates at midnight for start and end of day for end
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);

      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      dateFilter = and(
        gte(orders.createdAt, start),
        lte(orders.createdAt, end)
      );
    }

    // Fetch orders with date filter
    const allOrders = await db.query.orders.findMany({
      where: dateFilter,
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
      orderBy: (orders, { desc }) => [desc(orders.createdAt)],
    });

    return NextResponse.json(allOrders);
  } catch (error) {
    console.error('Error fetching sales:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales' },
      { status: 500 }
    );
  }
}
