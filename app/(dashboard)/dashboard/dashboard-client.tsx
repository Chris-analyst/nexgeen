'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Toast, useToast } from '@/components/ui/toast';
import { EmptyState } from '@/components/ui/empty-state';
import { useEffect, useRef, useState } from 'react';
import type { User, Enrollment, Program, Cohort, Order } from '@/lib/db/schema';
import { formatDateWithTimezone } from '@/lib/utils/date-format';
import { CertificatesDisplay } from '@/components/certificates-display';
import { StudentOrderHistory } from '@/components/student-order-history';
import { Users, BookOpen } from 'lucide-react';

interface DashboardContentProps {
  user: User;
  userEnrollments: Array<{ enrollment: Enrollment; program: Program; cohort: Cohort | null }>;
  userOrders?: Array<Order & { program: { id: string; title: string } }>;
  showRegistrationSuccess?: boolean;
  showProfileUpdated?: boolean;
  errorParam?: string;
  messageParam?: string;
}

export function DashboardContent({
  user,
  userEnrollments,
  userOrders = [],
  showRegistrationSuccess,
  showProfileUpdated,
  errorParam,
  messageParam,
}: DashboardContentProps) {
  const { showToast, ToastContainer } = useToast();
  const hasShownRegistrationToast = useRef(false);
  const hasShownProfileToast = useRef(false);
  const hasShownErrorToast = useRef(false);
  const [activeTab, setActiveTab] = useState<'programs' | 'certificates' | 'orders'>('programs');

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

  useEffect(() => {
    if (errorParam === 'access_denied' && !hasShownErrorToast.current) {
      showToast(messageParam || 'Access denied', 'error');
      hasShownErrorToast.current = true;
    }
  }, [errorParam, messageParam, showToast]);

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
                <div className="text-3xl font-bold text-[#00E5FF] dark:text-blue-400">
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

          {/* Tab Navigation */}
          <div className="mb-6">
            <div className="flex space-x-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setActiveTab('programs')}
                className={`pb-3 px-1 font-semibold transition-colors duration-200 ${
                  activeTab === 'programs'
                    ? 'text-[#00E5FF] dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                My Programs
              </button>
              <button
                onClick={() => setActiveTab('certificates')}
                className={`pb-3 px-1 font-semibold transition-colors duration-200 ${
                  activeTab === 'certificates'
                    ? 'text-[#00E5FF] dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Certificates
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`pb-3 px-1 font-semibold transition-colors duration-200 ${
                  activeTab === 'orders'
                    ? 'text-[#00E5FF] dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Order History
              </button>
            </div>
          </div>

          {/* Programs Tab */}
          {activeTab === 'programs' && (
            <>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                My Programs
              </h2>

          {/* Enrollments List */}
          {userEnrollments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userEnrollments.map(({ enrollment, program, cohort }) => (
                <Card
                  key={enrollment.id}
                  className="hover:shadow-lg transition-shadow duration-200"
                >
                  {program.thumbnailUrl && (
                    <div className="relative h-40 bg-gradient-to-br from-[#001A33] to-[#00E5FF]">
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
                    {cohort && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {cohort.name}
                      </p>
                    )}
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
                            className="bg-gradient-to-r bg-[#001A33] h-2 rounded-full transition-all duration-300"
                            style={{ width: `${enrollment.progressPercentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Enrolled Date */}
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Enrolled on {formatDateWithTimezone(enrollment.enrolledAt)}
                      </p>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        {cohort && (
                          <Link
                            href={`/cohort/${cohort.id}`}
                            className="block w-full text-center bg-[#001A33] hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out"
                          >
                            View Cohort
                          </Link>
                        )}
                        <Link
                          href={`/programs/${program.id}`}
                          className="block w-full text-center bg-gradient-to-r bg-[#001A33] hover:bg-[#003366] text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out"
                        >
                          {enrollment.progressPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8">
                <EmptyState
                  icon={
                    <BookOpen className="w-16 h-16" strokeWidth={1.5} />
                  }
                  title="No programs yet"
                  description="You haven't enrolled in any programs yet. Start your learning journey by exploring our catalog of training programs."
                  action={{
                    label: "Browse Programs",
                    href: "/programs",
                  }}
                />
              </CardContent>
            </Card>
          )}
            </>
          )}

          {/* Certificates Tab */}
          {activeTab === 'certificates' && (
            <>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                My Certificates
              </h2>
              <CertificatesDisplay userId={user.id} />
            </>
          )}

          {/* Order History Tab */}
          {activeTab === 'orders' && (
            <>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Order History
              </h2>
              <StudentOrderHistory orders={userOrders} />
            </>
          )}
        </div>
      </section>
    </>
  );
}