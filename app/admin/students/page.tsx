'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { EmptyState } from '@/components/ui/empty-state';
import { AdminStudentsPageSkeleton, AdminStudentsTableSkeleton } from '@/components/admin/admin-skeletons';
import { FiltersBar } from '@/components/admin/filters-bar';
import { Users } from 'lucide-react';

interface Enrollment {
  id: string;
  programId: string;
  programTitle: string;
  status: string;
  progressPercentage: number;
  enrolledAt: string;
  completedAt: string | null;
}

interface Student {
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
  totalEnrollments: number;
  activeEnrollments: number;
  completedEnrollments: number;
  averageProgress: number;
  enrollments: Enrollment[];
}

function AdminStudentsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1', 10));
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showEnrollmentsModal, setShowEnrollmentsModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Update URL when search or page changes
  const updateSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);

    const params = new URLSearchParams();
    if (value.trim()) params.set('search', value.trim());
    params.set('page', '1');

    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: false });
  };

  // Update page number and URL
  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    params.set('page', page.toString());

    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: true });
  };

  // Fetch students when search or page changes
  useEffect(() => {
    const abortController = new AbortController();

    const fetchStudents = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', currentPage.toString());
        params.set('limit', '20');
        if (search.trim()) params.set('search', search.trim());

        const response = await fetch(`/api/admin/students?${params.toString()}`, {
          signal: abortController.signal,
        });
        if (!response.ok) throw new Error('Failed to fetch students');
        const data = await response.json();
        setStudents(data.students);
        setTotalCount(data.pagination.totalCount);
        setTotalPages(data.pagination.totalPages);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted');
          return;
        }
        console.error('Error fetching students:', error);
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchStudents();

    return () => {
      abortController.abort();
    };
  }, [search, currentPage]);

  // Export students to CSV
  const exportToCSV = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());

      const response = await fetch(`/api/admin/students/export?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to export CSV');

      // Get the blob and create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `students-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export students. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // View enrollments for a student
  const viewEnrollments = (student: Student) => {
    setSelectedStudent(student);
    setShowEnrollmentsModal(true);
  };

  // Filter students by status
  const filteredStudents = students.filter((student) => {
    if (statusFilter === 'all') return true;

    const hasActiveEnrollment = student.activeEnrollments > 0;
    const hasCompletedEnrollment = student.completedEnrollments > 0;

    switch (statusFilter) {
      case 'enrolled':
        return hasActiveEnrollment;
      case 'graduate':
        return hasCompletedEnrollment && !hasActiveEnrollment;
      default:
        return true;
    }
  });

  // Get counts for filters
  const statusCounts = {
    all: students.length,
    enrolled: students.filter((s) => s.activeEnrollments > 0).length,
    graduate: students.filter((s) => s.completedEnrollments > 0 && s.activeEnrollments === 0).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Student Management</h1>
              <p className="mt-2 text-gray-600">
                View and export student data
              </p>
            </div>
            <button
              onClick={exportToCSV}
              disabled={exporting || loading || students.length === 0}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out font-medium min-h-[44px] inline-flex items-center"
            >
              {exporting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Exporting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export Students
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Status Filter */}
        <FiltersBar
          searchValue={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search by name or email..."
          filters={[
            { value: 'all', label: 'All Students', count: statusCounts.all },
            { value: 'enrolled', label: 'Enrolled', count: statusCounts.enrolled },
            { value: 'graduate', label: 'Graduate', count: statusCounts.graduate },
          ]}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filterLabel="Status:"
        />

        {/* Clear Search Button */}
        {search && (
          <div className="mt-4">
            <button
              onClick={() => updateSearch('')}
              className="text-sm text-[#00E5FF] hover:text-blue-800 min-h-[44px] inline-flex items-center px-2 py-2"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            {loading ? (
              'Loading students...'
            ) : (
              <>
                Showing <strong>{filteredStudents.length}</strong> of <strong>{totalCount}</strong> student{totalCount !== 1 ? 's' : ''}
              </>
            )}
          </p>
        </div>

        {/* Students Table */}
        {loading ? (
          <AdminStudentsTableSkeleton />
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <EmptyState
              icon={<Users className="w-16 h-16" strokeWidth={1.5} />}
              title={search ? "No students found" : "No students yet"}
              description={search ? "We couldn't find any students matching your search criteria. Try different keywords or clear your search." : "There are no students registered yet. Students will appear here once they enroll in programs."}
              action={search ? {
                label: "Clear Search",
                onClick: () => updateSearch(''),
              } : undefined}
              suggestions={search ? [
                "Checking your spelling",
                "Using fewer characters",
                "Searching by email only"
              ] : undefined}
            />
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Enrollments
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{student.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{student.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {student.totalEnrollments} total
                          <span className="text-xs text-gray-500 ml-1">
                            ({student.activeEnrollments} active, {student.completedEnrollments} completed)
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 max-w-[100px]">
                            <div
                              className="bg-[#001A33] h-2.5 rounded-full"
                              style={{ width: `${student.averageProgress}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{student.averageProgress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {new Date(student.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => viewEnrollments(student)}
                          className="text-sm text-[#00E5FF] hover:text-blue-800 min-h-[44px] inline-flex items-center px-2 py-2"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out min-h-[44px]"
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`min-w-[44px] px-3 py-3 border rounded-md text-sm font-medium transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out min-h-[44px]${
                        currentPage === pageNum
                          ? ' border-blue-600 bg-[#001A33] text-white'
                          : ' border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out min-h-[44px]"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enrollments Modal */}
      {showEnrollmentsModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedStudent.name || selectedStudent.email}
              </h2>
              <button
                onClick={() => setShowEnrollmentsModal(false)}
                className="text-gray-400 hover:text-gray-600 min-h-[44px] inline-flex items-center px-2 py-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
              {selectedStudent.enrollments.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No enrollments found</p>
              ) : (
                <div className="space-y-4">
                  {selectedStudent.enrollments.map((enrollment) => (
                    <div key={enrollment.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-gray-900">{enrollment.programTitle}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          enrollment.status === 'active'
                            ? 'bg-blue-100 text-blue-800'
                            : enrollment.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {enrollment.status}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center">
                          <span className="w-24">Progress:</span>
                          <div className="flex-1 flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-[#001A33] h-2 rounded-full"
                                style={{ width: `${enrollment.progressPercentage}%` }}
                              ></div>
                            </div>
                            <span>{enrollment.progressPercentage}%</span>
                          </div>
                        </div>
                        <div>
                          <span className="w-24 inline-block">Enrolled:</span>
                          {new Date(enrollment.enrolledAt).toLocaleDateString()}
                        </div>
                        {enrollment.completedAt && (
                          <div>
                            <span className="w-24 inline-block">Completed:</span>
                            {new Date(enrollment.completedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminStudentsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading students...</p>
        </div>
      </div>
    }>
      <AdminStudentsPageContent />
    </Suspense>
  );
}
