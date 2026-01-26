import { db } from '@/lib/db/drizzle';
import { enrollments, programs, cohorts } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardContent } from './dashboard-client';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ registration?: string; profile?: string }>;
}) {
  const user = await getUser();
  const params = await searchParams;
  const showRegistrationSuccess = params.registration === 'success';
  const showProfileUpdated = params.profile === 'updated';

  if (!user) {
    return (
      <div className="flex-1 p-4 lg:p-8">
        <p>Please sign in to view your dashboard.</p>
      </div>
    );
  }

  // Get user's enrollments with program and cohort details
  const userEnrollments = await db
    .select({
      enrollment: enrollments,
      program: programs,
      cohort: cohorts,
    })
    .from(enrollments)
    .innerJoin(programs, eq(enrollments.programId, programs.id))
    .leftJoin(cohorts, eq(enrollments.cohortId, cohorts.id))
    .where(eq(enrollments.userId, user.id))
    .limit(10);

  return (
    <DashboardContent
      user={user}
      userEnrollments={userEnrollments}
      showRegistrationSuccess={showRegistrationSuccess}
      showProfileUpdated={showProfileUpdated}
    />
  );
}
