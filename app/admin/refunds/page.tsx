'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RefreshCw, CheckCircle, XCircle, Clock, User, Calendar, DollarSign, FileText } from 'lucide-react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { Refund } from '@/lib/db/schema';

interface RefundWithDetails extends Refund {
  order: {
    id: string;
    amount: string;
    currency: string;
    status: string;
    stripePaymentIntentId?: string | null;
    program: {
      id: string;
      title: string;
    };
  };
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

export default function AdminRefundsPage() {
  const [refunds, setRefunds] = useState<RefundWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedRefund, setSelectedRefund] = useState<RefundWithDetails | null>(null);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [action, setAction] = useState<'approve' | 'reject'>('approve');
  const [adminNotes, setAdminNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRefunds();
  }, [filterStatus]);

  const fetchRefunds = async () => {
    setLoading(true);
    try {
      const url = filterStatus === 'all'
        ? '/api/admin/refunds'
        : `/api/admin/refunds?status=${filterStatus}`;

      const response = await fetch(url);
      const data = await response.json();
      setRefunds(data.refunds || []);
    } catch (error) {
      console.error('Error fetching refunds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedRefund) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/admin/refunds/${selectedRefund.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, adminNotes: adminNotes || undefined }),
      });

      const data = await response.json();

      if (response.ok) {
        // Refresh list
        fetchRefunds();
        setActionDialogOpen(false);
        setSelectedRefund(null);
        setAdminNotes('');
      } else {
        alert(data.error || 'Failed to process refund');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openActionDialog = (refund: RefundWithDetails, actionType: 'approve' | 'reject') => {
    setSelectedRefund(refund);
    setAction(actionType);
    setAdminNotes('');
    setActionDialogOpen(true);
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
      case 'processed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'approved':
      case 'processed':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: string, currency: string = 'USD'): string => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(num);
  };

  const formatDate = (date: Date | string): string => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const stats = {
    total: refunds.length,
    pending: refunds.filter(r => r.status === 'pending').length,
    processed: refunds.filter(r => r.status === 'processed').length,
    rejected: refunds.filter(r => r.status === 'rejected').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Refund Requests</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage student refund requests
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
              Filter by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                All ({stats.total})
              </Button>
              <Button
                variant={filterStatus === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('pending')}
              >
                Pending ({stats.pending})
              </Button>
              <Button
                variant={filterStatus === 'processed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('processed')}
              >
                Processed ({stats.processed})
              </Button>
              <Button
                variant={filterStatus === 'rejected' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('rejected')}
              >
                Rejected ({stats.rejected})
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Refunds List */}
        {loading ? (
          <div className="text-center py-12">
            <RefreshCw className="h-8 w-8 text-gray-400 mx-auto mb-4 animate-spin" />
            <p className="text-gray-500">Loading refund requests...</p>
          </div>
        ) : refunds.length === 0 ? (
          <Card>
            <CardContent className="p-12">
              <div className="text-center">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No refund requests found
                </h3>
                <p className="text-gray-500">
                  {filterStatus === 'all'
                    ? 'No refund requests have been submitted yet.'
                    : `No ${filterStatus} refund requests found.`}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {refunds.map((refund) => (
              <Card key={refund.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {refund.order.program.title}
                        </h3>
                        <Badge className={getStatusColor(refund.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(refund.status)}
                            {refund.status.charAt(0).toUpperCase() + refund.status.slice(1)}
                          </span>
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                        {/* Customer */}
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <div>
                            <div className="font-medium text-gray-900">
                              {refund.user.name || 'Unknown'}
                            </div>
                            <div className="text-xs">{refund.user.email}</div>
                          </div>
                        </div>

                        {/* Amount */}
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          <div>
                            <div className="font-medium text-gray-900">
                              {formatCurrency(refund.amount, refund.order.currency)}
                            </div>
                            <div className="text-xs">Refund Amount</div>
                          </div>
                        </div>

                        {/* Date */}
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <div>
                            <div className="font-medium text-gray-900">
                              {formatDate(refund.createdAt)}
                            </div>
                            <div className="text-xs">Request Date</div>
                          </div>
                        </div>

                        {/* Order ID */}
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <div>
                            <div className="font-medium text-gray-900 text-xs">
                              Order: {refund.orderId.slice(0, 8)}...
                            </div>
                            <div className="text-xs">Stripe: {refund.order.stripePaymentIntentId?.slice(0, 8)}...</div>
                          </div>
                        </div>
                      </div>

                      {/* Reason */}
                      <div className="bg-gray-50 rounded-md p-3 text-sm">
                        <div className="font-medium text-gray-700 mb-1">Reason:</div>
                        <div className="text-gray-600">{refund.reason}</div>
                      </div>

                      {/* Admin Notes */}
                      {refund.adminNotes && (
                        <div className="mt-2 bg-blue-50 rounded-md p-3 text-sm">
                          <div className="font-medium text-blue-700 mb-1">Admin Notes:</div>
                          <div className="text-blue-600">{refund.adminNotes}</div>
                        </div>
                      )}

                      {/* Stripe Refund ID */}
                      {refund.stripeRefundId && (
                        <div className="mt-2 text-xs text-gray-500">
                          Stripe Refund ID: {refund.stripeRefundId}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons - Only for pending */}
                    {refund.status === 'pending' && (
                      <div className="ml-4 flex flex-col gap-2">
                        <Button
                          size="sm"
                          onClick={() => openActionDialog(refund, 'approve')}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openActionDialog(refund, 'reject')}
                          className="border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === 'approve' ? 'Approve Refund Request' : 'Reject Refund Request'}
            </DialogTitle>
            <DialogDescription>
              {action === 'approve'
                ? 'This will process a refund via Stripe and mark the order as refunded.'
                : 'This will reject the refund request without processing a refund.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedRefund && (
              <div className="bg-gray-50 rounded-md p-3 text-sm">
                <div className="font-medium text-gray-700">Program:</div>
                <div className="text-gray-900">{selectedRefund.order.program.title}</div>
                <div className="font-medium text-gray-700 mt-2">Refund Amount:</div>
                <div className="text-gray-900">
                  {formatCurrency(selectedRefund.amount, selectedRefund.order.currency)}
                </div>
                <div className="font-medium text-gray-700 mt-2">Student Reason:</div>
                <div className="text-gray-600">{selectedRefund.reason}</div>
              </div>
            )}
            <div>
              <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
              <Textarea
                id="adminNotes"
                placeholder="Add any notes for the student..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setActionDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              disabled={isSubmitting}
              className={action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {isSubmitting ? 'Processing...' : action === 'approve' ? 'Approve & Process' : 'Reject Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
