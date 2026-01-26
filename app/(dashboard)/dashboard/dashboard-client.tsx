'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Toast, useToast } from '@/components/ui/toast';
import { useEffect, useRef } from 'react';
import type { User, Enrollment, Program } from '@/lib/db/schema';
import { formatDateWithTimezone } from '@/lib/utils/date-format';

interface DashboardContentProps {
  user: User;
  userEnrollments: Array<{ enrollment: Enrollment; program: Program }>;
  showRegistrationSuccess?: boolean;
  showProfileUpdated?: boolean;
}

export function DashboardContent({
  user,
  userEnrollments,
  showRegistrationSuccess,
  showProfileUpdated,
}: DashboardContentProps) {
  const { showToast, ToastContainer } = useToast();
  const hasShownRegistrationToast = useRef(false);
  const hasShownProfileToast = useRef(false);

  useEffect(() => {
    if (showRegistrationSuccess && !hasShownRegistrationToast.current) {
      showToast('Welcome to NexGeen! Your account has been created successfully.');
      hasShownRegistrationToast.current = true;
    }
  }, [showRegistrationSuccess, showToast]);

  useEffect(() => {
    if (showProfileUpdated && !hasShownProfileToast.current) {
      showToast('Profile updated successfully!');
      hasShownProfileToast.current = true;
    }
  }, [showProfileUpdated, showToast]);

  return (
    <>
      <ToastContainer />
      <section className="flex-1 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome back, {user.name || user.email}!
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Continue your learning journey
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Enrolled Programs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 dark:text-white">
                  {userEnrollments.length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  In Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {userEnrollments.filter(e => e.enrollment.status === 'active').length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Completed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {userEnrollments.filter(e => e.enrollment.status === 'completed').length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enrollments Section */}
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              My Programs
            </h2>
          </div>

          {/* Enrollments List */}
          {userEnrollments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userEnrollments.map(({ enrollment, program }) => (
                <Card
                  key={enrollment.id}
                  className="hover:shadow-lg transition-shadow duration-200"
                >
                  {program.thumbnailUrl && (
                    <div className="relative h-40 bg-gradient-to-br from-blue-500 to-purple-600">
                      <img
                        src={program.thumbnailUrl}
                        alt={program.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold">
                        {enrollment.status}
                      </div>
                    </div>
                  )}

                  <CardHeader>
                    <CardTitle className="text-lg">{program.title}</CardTitle>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">
                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Progress</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {enrollment.progressPercentage}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${enrollment.progressPercentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Enrolled Date */}
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Enrolled on {formatDateWithTimezone(enrollment.enrolledAt)}
                      </p>

                      {/* Continue Learning Button */}
                      <Link
                        href={`/programs/${program.id}`}
                        className="block w-full text-center bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                      >
                        {enrollment.progressPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  You haven't enrolled in any programs yet.
                </p>
                <Link
                  href="/programs"
                  className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
                >
                  Browse Programs
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </>
  );
}