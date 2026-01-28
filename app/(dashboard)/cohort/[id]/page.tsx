import { db } from '@/lib/db/drizzle';
import { getUser } from '@/lib/db/queries';
import { cohorts, liveSessions, enrollments, programs } from '@/lib/db/schema';
import { eq, and, desc, gte } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Users, Clock, Video, ExternalLink } from 'lucide-react';
import { formatDateWithTimezone } from '@/lib/utils/date-format';
import { SessionCountdown } from '@/components/session-countdown';
import Link from 'next/link';

interface CohortDashboardPageProps {
  params: Promise<{ id: string }>;
}

export default async function CohortDashboardPage({ params }: CohortDashboardPageProps) {
  const user = await getUser();
  const { id } = await params;

  if (!user) {
    return notFound();
  }

  // Fetch cohort details
  const cohortDetails = await db
    .select({
      cohort: cohorts,
      program: programs,
    })
    .from(cohorts)
    .leftJoin(programs, eq(cohorts.programId, programs.id))
    .where(eq(cohorts.id, id))
    .limit(1);

  if (cohortDetails.length === 0) {
    return notFound();
  }

  const { cohort, program } = cohortDetails[0];

  // Verify user is enrolled in this cohort
  const enrollment = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, user.id),
        eq(enrollments.cohortId, id)
      )
    )
    .limit(1);

  if (enrollment.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
            <p className="text-gray-600 mb-4">
              You are not enrolled in this cohort.
            </p>
            <Link href="/dashboard">
              <Button>Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch upcoming live sessions
  const upcomingSessions = await db
    .select()
    .from(liveSessions)
    .where(eq(liveSessions.cohortId, id))
    .orderBy(desc(liveSessions.sessionDate));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-4">
            <Link href="/dashboard" className="inline-block text-sm text-[#00E5FF] hover:text-blue-700 py-3 px-2 min-h-[44px] leading-tight">
              ← Back to Dashboard
            </Link>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{cohort.name}</h1>
              <p className="text-lg text-gray-600">{program?.title}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 mt-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{formatDateWithTimezone(cohort.startDate)} - {formatDateWithTimezone(cohort.endDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{cohort.currentEnrollment} / {cohort.capacity} students</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Live Sessions</h2>

        {upcomingSessions.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No live sessions scheduled</h3>
              <p className="text-gray-600">
                Check back later for upcoming live sessions.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {upcomingSessions.map((session) => (
              <Card key={session.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{session.title}</CardTitle>
                      {session.description && (
                        <p className="text-gray-600 text-sm">{session.description}</p>
                      )}
                    </div>
                    <div className="ml-4">
                      <SessionCountdown
                        sessionDate={new Date(session.sessionDate)}
                        status={session.status}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>
                        {formatDateWithTimezone(new Date(session.sessionDate))}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4" />
                      <span>{session.durationMinutes} minutes</span>
                    </div>
                  </div>

                  {session.meetingUrl && (
                    <div className="mt-4">
                      <Button asChild>
                        <Link
                          href={session.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Join Session
                        </Link>
                      </Button>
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
