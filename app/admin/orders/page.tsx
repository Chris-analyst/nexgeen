import { db } from '@/lib/db/drizzle';
import { orders, users, programs } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, gte, lte, and, desc } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, DollarSign, User, ShoppingBag, ArrowLeft, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { OrderFilters } from './order-filters';

// Helper function to get status badge color
function getStatusColor(status: string): string {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'failed':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'refunded':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

// Helper function to get status icon
function getStatusIcon(status: string) {
  switch (status) {
    case 'pending':
      return <Clock className="h-4 w-4" />;
    case 'completed':
      return <CheckCircle className="h-4 w-4" />;
    case 'failed':
      return <XCircle className="h-4 w-4" />;
    case 'refunded':
      return <RefreshCw className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
}

// Helper function to format currency
function formatCurrency(amount: string, currency: string = 'USD'): string {
  const num = parseFloat(amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(num);
}

// Helper function to format date with timezone
function formatDateWithTimezone(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }).format(date);
}

interface SearchParams {
  searchParams: Promise<{ startDate?: string; endDate?: string; preset?: string }>;
}

export default async function AdminOrdersPage({ searchParams }: SearchParams) {
  const user = await getUser();

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Parse filter parameters
  const params = await searchParams;
  const startDate = params.startDate;
  const endDate = params.endDate;
  const preset = params.preset;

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
    // Custom date range - parse as dates at midnight in local timezone
    // Split the date string to avoid UTC conversion issues
    const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
    const [endYear, endMonth, endDay] = endDate.split('-').map(Number);

    // Create dates at midnight local time
    const start = new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0);
    const end = new Date(endYear, endMonth - 1, endDay, 23, 59, 59, 999);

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

  // Calculate statistics
  const totalRevenue = allOrders.reduce((sum, order) => {
    if (order.status === 'completed') {
      return sum + parseFloat(order.amount);
    }
    return sum;
  }, 0);

  const completedOrders = allOrders.filter((o) => o.status === 'completed').length;
  const pendingOrders = allOrders.filter((o) => o.status === 'pending').length;
  const failedOrders = allOrders.filter((o) => o.status === 'failed').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage orders and payments
              </p>
            </div>
            <Link href="/admin">
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Admin
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Filter by Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="text-gray-500">Loading filters...</div>}>
              <OrderFilters currentStartDate={startDate} currentEndDate={endDate} currentPreset={preset} />
            </Suspense>
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">
                {allOrders.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900">
                {formatCurrency(totalRevenue.toString())}
              </div>
              <p className="mt-1 text-xs text-gray-500">Completed orders only</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900">
                {completedOrders}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-900">
                {pendingOrders}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle>Orders {allOrders.length > 0 && `(${allOrders.length})`}</CardTitle>
          </CardHeader>
          <CardContent>
            {allOrders.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                <p className="text-gray-500">
                  {dateFilter
                    ? 'No orders match the selected date range.'
                    : 'No orders have been placed yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {allOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {order.program.title}
                          </h3>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          {/* Customer Info */}
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <div>
                              <div className="font-medium text-gray-900">
                                {order.user.name || 'Unknown'}
                              </div>
                              <div className="text-xs">{order.user.email}</div>
                            </div>
                          </div>

                          {/* Amount */}
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            <div>
                              <div className="font-medium text-gray-900">
                                {formatCurrency(order.amount, order.currency)}
                              </div>
                              <div className="text-xs">{order.currency}</div>
                            </div>
                          </div>

                          {/* Date */}
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <div>
                              <div className="font-medium text-gray-900">
                                {formatDateWithTimezone(new Date(order.createdAt))}
                              </div>
                              <div className="text-xs">
                                {Intl.DateTimeFormat().resolvedOptions().timeZone}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Payment Intent ID (if exists) */}
                        {order.stripePaymentIntentId && (
                          <div className="mt-2 text-xs text-gray-500">
                            Stripe Payment ID: {order.stripePaymentIntentId}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
