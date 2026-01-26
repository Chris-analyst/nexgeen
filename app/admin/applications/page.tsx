'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Calendar,
  Users,
} from 'lucide-react';
import { AdminApplicationsPageSkeleton } from '@/components/admin/admin-skeletons';

interface Application {
  id: string;
  status: 'pending' | 'approved' | 'rejected' | 'waitlisted';
  appliedAt: string;
  reviewedAt: string | null;
  notes: string | null;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  cohort: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    capacity: number;
    currentEnrollment: number;
  };
  program: {
    id: string;
    title: string;
  };
}

export default function ApplicationsManagePage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('pending');
  const [processing, setProcessing] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/applications?status=${filter}`);
      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }
      const data = await response.json();
      setApplications(data);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (
    applicationId: string,
    action: 'approve' | 'reject' | 'waitlist'
  ) => {
    try {
      setProcessing((prev) => new Set(prev).add(applicationId));
      setError(null);

      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: action === 'waitlist' ? 'waitlisted' : `${action}d`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Check if it's a race condition (409 Conflict)
        if (response.status === 409) {
          setError(
            `Race condition detected: ${data.message || 'Another admin already processed this application'}`
          );
          // Refresh to show current state
          fetchApplications();
          return;
        }
        throw new Error(data.error || 'Failed to update application');
      }

      // Remove the application from the list if it's no longer pending
      if (filter === 'pending') {
        setApplications((prev) =>
          prev.filter((app) => app.id !== applicationId)
        );
      } else {
        // Update the application in the list
        setApplications((prev) =>
          prev.map((app) =>
            app.id === applicationId ? { ...app, ...data.application } : app
          )
        );
      }
    } catch (err) {
      console.error('Error updating application:', err);
      setError(err instanceof Error ? err.message : 'Failed to update application');
    } finally {
      setProcessing((prev) => {
        const next = new Set(prev);
        next.delete(applicationId);
        return next;
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'waitlisted':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      case 'waitlisted':
        return <Users className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return <AdminApplicationsPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Applications
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Review and manage cohort applications
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="mb-6 flex gap-2">
          {['pending', 'approved', 'rejected', 'waitlisted'].map((status) => (
            <Button
              key={status}
              variant={filter === status ? 'default' : 'outline'}
              onClick={() => setFilter(status)}
              className="capitalize"
            >
              {status}
            </Button>
          ))}
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <p className="mt-2 text-gray-600">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-600">No {filter} applications found</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <Card key={application.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge className={getStatusColor(application.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(application.status)}
                            <span className="capitalize">{application.status}</span>
                          </span>
                        </Badge>
                        <span className="text-sm text-gray-600">
                          Applied on{' '}
                          {new Date(application.appliedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-600" />
                          <span className="font-medium">
                            {application.user.name || 'Unknown'}
                          </span>
                          <span className="text-gray-600">
                            ({application.user.email})
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {application.cohort.name} ({application.program.title})
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="w-4 h-4" />
                          <span>
                            Enrollment: {application.cohort.currentEnrollment} /{' '}
                            {application.cohort.capacity}
                          </span>
                        </div>

                        {application.reviewedAt && (
                          <div className="text-sm text-gray-600">
                            Reviewed on{' '}
                            {new Date(application.reviewedAt).toLocaleDateString()}
                          </div>
                        )}

                        {application.notes && (
                          <div className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Notes:</span>{' '}
                            {application.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action buttons - only show for pending applications */}
                    {application.status === 'pending' && (
                      <div className="flex gap-2 ml-4">
                        <Button
                          onClick={() => handleAction(application.id, 'approve')}
                          disabled={processing.has(application.id)}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          {processing.has(application.id) ? (
                            <div className="flex items-center gap-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Processing...
                            </div>
                          ) : (
                            'Approve'
                          )}
                        </Button>
                        <Button
                          onClick={() => handleAction(application.id, 'reject')}
                          disabled={processing.has(application.id)}
                          variant="destructive"
                          size="sm"
                        >
                          Reject
                        </Button>
                        <Button
                          onClick={() => handleAction(application.id, 'waitlist')}
                          disabled={processing.has(application.id)}
                          variant="outline"
                          size="sm"
                        >
                          Waitlist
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
    </div>
  );
}
