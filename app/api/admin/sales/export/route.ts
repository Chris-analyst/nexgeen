import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { orders, users, programs } from '@/lib/db/schema';
import { eq, and, gte, lte, desc } from 'drizzle-orm';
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

    // Calculate totals
    const totalRevenue = allOrders.reduce((sum, order) => {
      if (order.status === 'completed') {
        return sum + parseFloat(order.amount);
      }
      return sum;
    }, 0);

    // Generate CSV with UTF-8 BOM for Excel compatibility
    const csvHeader = '\uFEFFDate,Program,Amount,Currency,Status,Customer Name,Customer Email\n';

    const csvRows = allOrders.map((order) => {
      // Escape CSV fields: wrap in quotes if contains comma, quote, or newline
      const escapeField = (field: string | null | undefined): string => {
        if (field === null || field === undefined) return '';
        const str = String(field).replace(/"/g, '""'); // Escape quotes by doubling
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
          return `"${str}"`;
        }
        return str;
      };

      // Format date
      const dateStr = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(order.createdAt));

      // Format amount
      const amountStr = order.amount;

      // Format status (capitalize first letter)
      const statusStr = order.status.charAt(0).toUpperCase() + order.status.slice(1);

      return [
        escapeField(dateStr),
        escapeField(order.program.title),
        escapeField(amountStr),
        escapeField(order.currency),
        escapeField(statusStr),
        escapeField(order.user.name || 'Unknown'),
        escapeField(order.user.email),
      ].join(',');
    });

    const csvContent = csvHeader + csvRows.join('\n') + `\n"TOTALS",,${totalRevenue},,,,\n`;

    // Return CSV file with appropriate headers
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="sales-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting sales:', error);
    return NextResponse.json(
      { error: 'Failed to export sales' },
      { status: 500 }
    );
  }
}
