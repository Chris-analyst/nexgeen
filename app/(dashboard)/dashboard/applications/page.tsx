import { db } from '@/lib/db/drizzle';
import { getUser } from '@/lib/db/queries';
import { applications, cohorts, programs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, CheckCircle, XCircle, UserMinus } from 'lucide-react';
import { formatDateWithTimezone } from '@/lib/utils/date-format';
import Link from 'next/link';

export default async function StudentApplicationsPage() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="flex-1 p-4 lg:p-8">
        <p>Please sign in to view your applications.</p>
      </div>
    );
  }

  // Get user's applications with cohort and program details
  const userApplications = await db
    .select({
      id: applications.id,
      status: applications.status,
      appliedAt: applications.appliedAt,
      reviewedAt: applications.reviewedAt,
      notes: applications.notes,
      cohort: {
        id: cohorts.id,
        name: cohorts.name,
        startDate: cohorts.startDate,
        endDate: cohorts.endDate,
        capacity: cohorts.capacity,
        currentEnrollment: cohorts.currentEnrollment,
      },
      program: {
        id: programs.id,
        title: programs.title,
      },
    })
    .from(applications)
    .innerJoin(cohorts, eq(applications.cohortId, cohorts.id))
    .innerJoin(programs, eq(cohorts.programId, programs.id))
    .where(eq(applications.userId, user.id))
    .orderBy(applications.appliedAt);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'waitlisted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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
        return <UserMinus className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Applications
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your instructor-led program applications
          </p>
        </div>

        {/* Applications List */}
        {userApplications.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No applications yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  You haven't applied to any instructor-led programs yet.
                </p>
                <Link href="/programs">
                  <button className="px-6 py-3 bg-[#001A33] text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    Browse Programs
                  </button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {userApplications.map((application) => (
              <Card key={application.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={getStatusColor(application.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(application.status)}
                            <span className="capitalize">{application.status}</span>
                          </span>
                        </Badge>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Applied on {formatDateWithTimezone(new Date(application.appliedAt))}
                        </span>
                      </div>
                      <CardTitle className="text-2xl mb-1">
                        {application.program.title}
                      </CardTitle>
                      <p className="text-gray-600 dark:text-gray-400">
                        {application.cohort.name}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {formatDateWithTimezone(new Date(application.cohort.startDate))} - {formatDateWithTimezone(new Date(application.cohort.endDate))}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Users className="h-4 w-4" />
                      <span>
                        {application.cohort.currentEnrollment} / {application.cohort.capacity} students
                      </span>
                    </div>
                    {application.reviewedAt && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Clock className="h-4 w-4" />
                        <span>
                          Reviewed {formatDateWithTimezone(new Date(application.reviewedAt))}
                        </span>
                      </div>
                    )}
                  </div>

                  {application.notes && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                        Notes from admin:
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {application.notes}
                      </p>
                    </div>
                  )}

                  {/* Status-specific messages */}
                  {application.status === 'pending' && (
                    <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <p className="text-sm text-blue-800 dark:text-blue-300">
                        <strong>Pending Review:</strong> Your application is being reviewed by the instructor. You'll receive a notification once a decision is made.
                      </p>
                    </div>
                  )}

                  {application.status === 'approved' && (
                    <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <p className="text-sm text-green-800 dark:text-green-300">
                        <strong>🎉 Congratulations!</strong> Your application has been approved. Please complete your enrollment to secure your spot.
                      </p>
                    </div>
                  )}

                  {application.status === 'waitlisted' && (
                    <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                      <p className="text-sm text-yellow-800 dark:text-yellow-300">
                        <strong>Waitlisted:</strong> The cohort is currently full. You'll be contacted if a spot becomes available.
                      </p>
                    </div>
                  )}

                  {application.status === 'rejected' && (
                    <div className="mt-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <strong>Application Not Accepted:</strong> Thank you for your interest. Feel free to apply to other cohorts or programs.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
