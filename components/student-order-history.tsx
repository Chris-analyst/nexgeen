'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, DollarSign, CheckCircle, Clock, XCircle, Receipt } from 'lucide-react';
import type { Order, Program } from '@/lib/db/schema';

interface StudentOrderHistoryProps {
  orders: Array<Order & { program: Pick<Program, 'id' | 'title'> }>;
}

// Helper function to get status badge color
function getStatusColor(status: string): string {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-200';
    case 'completed':
      return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200';
    case 'failed':
      return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200';
    case 'refunded':
      return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300';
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
      return <Receipt className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
}

// Helper function to format currency
function formatCurrency(amount: string, currency: string = 'USD'): string {
  const num = parseFloat(amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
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

export function StudentOrderHistory({ orders }: StudentOrderHistoryProps) {
  return (
    <div className="space-y-6">
      {orders.length === 0 ? (
        <Card>
          <CardContent className="p-12">
            <div className="text-center">
              <Receipt className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No orders yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                You haven't made any purchases yet. Start your learning journey today!
              </p>
              <a
                href="/programs"
                className="inline-block bg-[#001A33] hover:bg-[#003366] text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
              >
                Browse Programs
              </a>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="hover:shadow-md transition-shadow duration-200"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {order.program.title}
                      </h3>
                      <Badge className={getStatusColor(order.status)}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(order.status)}
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      {/* Amount */}
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-500" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {formatCurrency(order.amount, order.currency)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {order.currency.toUpperCase()}
                          </div>
                        </div>
                      </div>

                      {/* Date */}
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {formatDateWithTimezone(new Date(order.createdAt))}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Purchase Date
                          </div>
                        </div>
                      </div>

                      {/* Order ID */}
                      <div className="flex items-center gap-2">
                        <Receipt className="h-4 w-4 text-gray-500" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white text-xs">
                            Order ID: {order.id.slice(0, 8)}...
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {order.stripePaymentIntentId
                              ? `Payment: ${order.stripePaymentIntentId.slice(0, 8)}...`
                              : 'Payment pending'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
