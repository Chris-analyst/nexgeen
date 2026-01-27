import { db } from '@/lib/db/drizzle';
import { enrollments, programs, cohorts, orders } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, desc } from 'drizzle-orm';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardContent } from './dashboard-client';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ registration?: string; profile?: string; error?: string; message?: string }>;
}) {
  const user = await getUser();
  const params = await searchParams;
  const showRegistrationSuccess = params.registration === 'success';
  const showProfileUpdated = params.profile === 'updated';
  const errorParam = params.error;
  const messageParam = params.message;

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

  // Get user's orders with program details
  const userOrders = await db.query.orders.findMany({
    where: eq(orders.userId, user.id),
    with: {
      program: {
        columns: {
          id: true,
          title: true,
        },
      },
    },
    orderBy: [desc(orders.createdAt)],
    limit: 20,
  });

  return (
    <DashboardContent
      user={user}
      userEnrollments={userEnrollments}
      userOrders={userOrders}
      showRegistrationSuccess={showRegistrationSuccess}
      showProfileUpdated={showProfileUpdated}
      errorParam={errorParam}
      messageParam={messageParam}
    />
  );
}
