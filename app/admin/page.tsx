import { db } from '@/lib/db/drizzle';
import { users, programs, enrollments, candidateProfiles } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, and, isNull, count } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, UserCheck, TrendingUp, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboardPage() {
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

  // Fetch statistics in parallel
  const [
    totalUsersResult,
    totalStudentsResult,
    totalProgramsResult,
    totalEnrollmentsResult,
    totalCandidatesResult,
  ] = await Promise.all([
    // Total users count (excluding deleted)
    db.select({ count: count() }).from(users).where(isNull(users.deletedAt)),
    // Total students count
    db.select({ count: count() }).from(users).where(
      and(
        eq(users.role, 'student'),
        isNull(users.deletedAt)
      )
    ),
    // Total programs count
    db.select({ count: count() }).from(programs),
    // Total enrollments count
    db.select({ count: count() }).from(enrollments),
    // Total candidate profiles count
    db.select({ count: count() }).from(candidateProfiles),
  ]);

  const totalUsers = totalUsersResult[0]?.count || 0;
  const totalStudents = totalStudentsResult[0]?.count || 0;
  const totalPrograms = totalProgramsResult[0]?.count || 0;
  const totalEnrollments = totalEnrollmentsResult[0]?.count || 0;
  const totalCandidates = totalCandidatesResult[0]?.count || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">
                Welcome back, {user.name || user.email}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <Card className="hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Users
                </CardTitle>
                <Users className="h-5 w-5 text-[#00E5FF]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalUsers}</div>
              <p className="mt-1 text-xs text-gray-500">Registered users</p>
            </CardContent>
          </Card>

          {/* Total Students */}
          <Card className="hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Students
                </CardTitle>
                <UserCheck className="h-5 w-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalStudents}</div>
              <p className="mt-1 text-xs text-gray-500">Enrolled students</p>
            </CardContent>
          </Card>

          {/* Total Programs */}
          <Card className="hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Programs
                </CardTitle>
                <BookOpen className="h-5 w-5 text-[#FF00FF]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalPrograms}</div>
              <p className="mt-1 text-xs text-gray-500">Training programs</p>
            </CardContent>
          </Card>

          {/* Total Enrollments */}
          <Card className="hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Enrollments
                </CardTitle>
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalEnrollments}</div>
              <p className="mt-1 text-xs text-gray-500">Total enrollments</p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Candidates */}
          <Card className="hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Candidate Profiles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{totalCandidates}</div>
              <p className="mt-1 text-xs text-gray-500">Active candidates</p>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/admin/programs"
                className="block w-full text-center bg-[#001A33] hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200"
              >
                Manage Programs
              </Link>
              <Link
                href="/admin/enrollments"
                className="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200"
              >
                Manage Enrollments
              </Link>
              <Link
                href="/admin/consultations"
                className="block w-full text-center bg-[#00E5FF] hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200"
              >
                Manage Consultations
              </Link>
              <Link
                href="/admin/orders"
                className="block w-full text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200"
              >
                Manage Orders
              </Link>
              <Link
                href="/admin/analytics"
                className="block w-full text-center bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200"
              >
                View Analytics
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Back to Dashboard */}
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
