'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { EmptyState } from '@/components/ui/empty-state';
import { ClipboardList } from 'lucide-react';
import { AdminEnrollmentsPageSkeleton } from '@/components/admin/admin-skeletons';

interface Enrollment {
  id: string;
  userId: string;
  programId: string;
  cohortId: string | null;
  status: string;
  progressPercentage: number;
  enrolledAt: string;
  completedAt: string | null;
  userName: string | null;
  userEmail: string;
  programTitle: string;
  programType: string;
  cohortName: string | null;
}

function AdminEnrollmentsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1', 10));
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');

  // Update URL when search, status filter, or page changes
  const updateFilters = (newSearch?: string, newStatus?: string, newPage?: number) => {
    const updatedSearch = newSearch !== undefined ? newSearch : search;
    const updatedStatus = newStatus !== undefined ? newStatus : statusFilter;
    const updatedPage = newPage !== undefined ? newPage : 1;

    setSearch(updatedSearch);
    setStatusFilter(updatedStatus);
    setCurrentPage(updatedPage);

    const params = new URLSearchParams();
    if (updatedSearch.trim()) params.set('search', updatedSearch.trim());
    if (updatedStatus) params.set('status', updatedStatus);
    params.set('page', updatedPage.toString());

    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: false });
  };

  // Update page number and URL
  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    updateFilters(search, statusFilter, page);
  };

  // Fetch enrollments when filters or page changes
  useEffect(() => {
    const abortController = new AbortController();

    const fetchEnrollments = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', currentPage.toString());
        params.set('limit', '20');
        if (search.trim()) params.set('search', search.trim());
        if (statusFilter) params.set('status', statusFilter);

        const response = await fetch(`/api/admin/enrollments?${params.toString()}`, {
          signal: abortController.signal,
        });
        if (!response.ok) throw new Error('Failed to fetch enrollments');
        const data = await response.json();
        setEnrollments(data.enrollments);
        setTotalCount(data.pagination.totalCount);
        setTotalPages(data.pagination.totalPages);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted');
          return;
        }
        console.error('Error fetching enrollments:', error);
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEnrollments();

    return () => {
      abortController.abort();
    };
  }, [search, statusFilter, currentPage]);

  // Export enrollments to CSV
  const exportToCSV = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);

      const response = await fetch(`/api/admin/enrollments/export?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to export CSV');

      // Get the blob and create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enrollments-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export enrollments. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // Format program type for display
  const formatProgramType = (type: string) => {
    if (type === 'self_paced') return 'Self-Paced';
    if (type === 'instructor_led') return 'Instructor-Led';
    if (type === 'both') return 'Both';
    return type;
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    if (status === 'active') return 'bg-blue-100 text-blue-800';
    if (status === 'completed') return 'bg-green-100 text-green-800';
    if (status === 'cancelled') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <AdminEnrollmentsPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Enrollment Management</h1>
              <p className="mt-2 text-gray-600">
                View and export enrollment data
              </p>
            </div>
            <button
              onClick={exportToCSV}
              disabled={exporting || loading || enrollments.length === 0}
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
                  Export Enrollments
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <input
                id="search"
                type="text"
                value={search}
                onChange={(e) => updateFilters(e.target.value, statusFilter, 1)}
                placeholder="Search by student name, email, or program"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => updateFilters(search, e.target.value, 1)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          {(search || statusFilter) && (
            <div className="mt-4">
              <button
                onClick={() => updateFilters('', '', 1)}
                className="text-sm text-[#00E5FF] hover:text-blue-800 min-h-[44px] inline-flex items-center px-2 py-2"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            {loading ? (
              'Loading enrollments...'
            ) : (
              <>
                Showing <strong>{enrollments.length}</strong> of <strong>{totalCount}</strong> enrollment{totalCount !== 1 ? 's' : ''}
              </>
            )}
          </p>
        </div>

        {/* Enrollments Table */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <EmptyState
              icon={<ClipboardList className="w-16 h-16" strokeWidth={1.5} />}
              title={search || statusFilter ? "No enrollments found" : "No enrollments yet"}
              description={search || statusFilter ? "We couldn't find any enrollments matching your filters. Try adjusting your search or status filter." : "There are no enrollments yet. Students will appear here once they enroll in programs."}
              action={search || statusFilter ? {
                label: "Clear Filters",
                onClick: () => updateFilters('', '', 1),
              } : undefined}
              suggestions={search || statusFilter ? [
                "Using fewer search terms",
                "Trying a different status filter",
                "Clearing all filters"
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
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Program
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Enrolled
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {enrollments.map((enrollment) => (
                    <tr key={enrollment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{enrollment.userName || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{enrollment.userEmail}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{enrollment.programTitle}</div>
                        {enrollment.cohortName && (
                          <div className="text-sm text-gray-500">{enrollment.cohortName}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{formatProgramType(enrollment.programType)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(enrollment.status)}`}>
                          {enrollment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 max-w-[100px]">
                            <div
                              className="bg-[#001A33] h-2.5 rounded-full"
                              style={{ width: `${enrollment.progressPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{enrollment.progressPercentage}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {new Date(enrollment.enrolledAt).toLocaleDateString()}
                        </div>
                        {enrollment.completedAt && (
                          <div className="text-xs text-gray-500">
                            Completed: {new Date(enrollment.completedAt).toLocaleDateString()}
                          </div>
                        )}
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
    </div>
  );
}

export default function AdminEnrollmentsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <AdminEnrollmentsPageContent />
    </Suspense>
  );
}
