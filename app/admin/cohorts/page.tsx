import { db } from '@/lib/db/drizzle';
import { cohorts, programs } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, desc } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Users, Calendar, Plus } from 'lucide-react';
import Link from 'next/link';
import { formatDateRange } from '@/lib/utils/date-format';

export default async function CohortsListPage() {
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

  // Fetch cohorts with program details
  const cohortsList = await db
    .select({
      id: cohorts.id,
      name: cohorts.name,
      startDate: cohorts.startDate,
      endDate: cohorts.endDate,
      capacity: cohorts.capacity,
      currentEnrollment: cohorts.currentEnrollment,
      status: cohorts.status,
      programTitle: programs.title,
    })
    .from(cohorts)
    .leftJoin(programs, eq(cohorts.programId, programs.id))
    .orderBy(desc(cohorts.createdAt));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Cohorts</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage instructor-led program cohorts
              </p>
            </div>
            <Link href="/admin/cohorts/new">
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Cohort
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {cohortsList.length === 0 ? (
          <Card className="p-8">
            <EmptyState
              icon={<Users className="w-16 h-16" strokeWidth={1.5} />}
              title="No cohorts yet"
              description="Create your first cohort to manage instructor-led program sessions and track student progress."
              action={{
                label: "Create Your First Cohort",
                href: "/admin/cohorts/new",
              }}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cohortsList.map((cohort) => (
              <Card key={cohort.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{cohort.name}</CardTitle>
                  <p className="text-sm text-gray-600">{cohort.programTitle}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>
                      {formatDateRange(cohort.startDate, cohort.endDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>
                      {cohort.currentEnrollment} / {cohort.capacity} students
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      cohort.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                      cohort.status === 'active' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {cohort.status}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Back to Dashboard */}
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
