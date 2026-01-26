import { db } from '@/lib/db/drizzle';
import { consultations, users } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, Mail, AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { ConsultationActions } from './consultation-actions';

// Helper function to check if a consultation is overdue
function isOverdue(preferredDate: string, status: string): boolean {
  if (status !== 'pending') return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = preferredDate.split('-').map(Number);
  const consultationDate = new Date(year, month - 1, day);
  consultationDate.setHours(0, 0, 0, 0);

  return consultationDate < today;
}

// Helper function to get status badge color
function getStatusColor(status: string): string {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'confirmed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'cancelled':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'overdue':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

// Helper function to get status icon
function getStatusIcon(status: string) {
  switch (status) {
    case 'pending':
      return <Clock className="h-4 w-4" />;
    case 'confirmed':
      return <CheckCircle className="h-4 w-4" />;
    case 'completed':
      return <CheckCircle className="h-4 w-4" />;
    case 'cancelled':
      return <XCircle className="h-4 w-4" />;
    case 'overdue':
      return <AlertCircle className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
}

export default async function AdminConsultationsPage() {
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

  // Fetch all consultations with user info
  const allConsultations = await db.query.consultations.findMany({
    with: {
      user: {
        columns: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: (consultations, { desc }) => [desc(consultations.createdAt)],
  });

  // Process consultations to detect overdue status
  const processedConsultations = allConsultations.map((consultation) => {
    const overdue = isOverdue(consultation.preferredDate, consultation.status);
    return {
      ...consultation,
      isOverdue: overdue,
      displayStatus: overdue ? 'overdue' : consultation.status,
    };
  });

  // Separate overdue consultations for highlighting
  const overdueConsultations = processedConsultations.filter((c) => c.isOverdue);
  const activeConsultations = processedConsultations.filter((c) => !c.isOverdue);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Consultations</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage consultation requests
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">
                {processedConsultations.length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-red-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Overdue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900">
                {overdueConsultations.length}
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
              <div className="text-3xl font-bold text-gray-900">
                {processedConsultations.filter((c) => c.status === 'pending' && !c.isOverdue).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">
                {processedConsultations.filter((c) => c.status === 'completed').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Overdue Consultations Section */}
        {overdueConsultations.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">
                Overdue Consultations ({overdueConsultations.length})
              </h2>
            </div>
            <div className="space-y-4">
              {overdueConsultations.map((consultation) => (
                <Card key={consultation.id} className="border-red-300 bg-red-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {consultation.topic}
                          </h3>
                          <Badge className={getStatusColor('overdue')} variant="outline">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            OVERDUE
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-gray-700">
                            <User className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">{consultation.user.name}</span>
                            <span className="text-gray-500">({consultation.user.email})</span>
                          </div>

                          <div className="flex items-center gap-2 text-gray-700">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <span>{consultation.preferredDate}</span>
                            <Clock className="h-4 w-4 text-gray-500 ml-2" />
                            <span>{consultation.preferredTime}</span>
                            <span className="text-gray-500">({consultation.durationMinutes} min)</span>
                          </div>

                          {consultation.notes && (
                            <div className="md:col-span-2 text-gray-600 italic">
                              "{consultation.notes}"
                            </div>
                          )}

                          <div className="md:col-span-2 text-xs text-gray-500">
                            Requested: {new Date(consultation.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <ConsultationActions consultation={consultation} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Active Consultations Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            All Consultations ({activeConsultations.length})
          </h2>
          <div className="space-y-4">
            {activeConsultations.map((consultation) => (
              <Card key={consultation.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {consultation.topic}
                        </h3>
                        <Badge className={getStatusColor(consultation.status)} variant="outline">
                          {getStatusIcon(consultation.status)}
                          <span className="ml-1 capitalize">{consultation.status}</span>
                        </Badge>
                        <Badge variant="outline" className="bg-purple-50 text-purple-800 border-purple-200">
                          {consultation.type}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-700">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="font-medium">{consultation.user.name}</span>
                          <span className="text-gray-500">({consultation.user.email})</span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-700">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span>{consultation.preferredDate}</span>
                          <Clock className="h-4 w-4 text-gray-500 ml-2" />
                          <span>{consultation.preferredTime}</span>
                          <span className="text-gray-500">({consultation.durationMinutes} min)</span>
                        </div>

                        {consultation.notes && (
                          <div className="md:col-span-2 text-gray-600 italic">
                            "{consultation.notes}"
                          </div>
                        )}

                        <div className="md:col-span-2 text-xs text-gray-500">
                          Requested: {new Date(consultation.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <ConsultationActions consultation={consultation} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-8">
          <Link
            href="/admin"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out"
          >
            ← Back to Admin Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
