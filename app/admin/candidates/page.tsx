'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { EmptyState } from '@/components/ui/empty-state';
import { Users } from 'lucide-react';
import { AdminCandidatesPageSkeleton } from '@/components/admin/admin-skeletons';

interface Candidate {
  id: string;
  name: string;
  email: string;
  location: string | null;
  skills: string[];
  employmentType: string;
  availabilityStatus: string;
  isStudent: boolean;
  isGraduate: boolean;
  about: string | null;
  resumeUrl: string | null;
  phone: string | null;
}

function AdminCandidatesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1', 10));
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState({
    skills: searchParams.get('skills') || '',
    location: searchParams.get('location') || '',
    employmentType: searchParams.get('employmentType') || '',
    availabilityStatus: searchParams.get('availabilityStatus') || '',
    isStudent: searchParams.get('isStudent') || '',
  });

  // Update URL when filters change
  const updateFilters = (key: string, value: string) => {
    let trimmedValue = value.trim();
    const MAX_FILTER_LENGTH = 500;
    if (trimmedValue.length > MAX_FILTER_LENGTH) {
      trimmedValue = trimmedValue.substring(0, MAX_FILTER_LENGTH);
    }

    const newFilters = { ...filters, [key]: trimmedValue };
    setFilters(newFilters);
    setCurrentPage(1);

    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set('page', '1');

    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: false });
  };

  // Update page number and URL
  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);

    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set('page', page.toString());

    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: true });
  };

  // Fetch candidates when filters or page changes
  useEffect(() => {
    const abortController = new AbortController();

    const fetchCandidates = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params.set(k, v);
        });
        params.set('page', currentPage.toString());
        params.set('limit', '20');

        const response = await fetch(`/api/admin/candidates?${params.toString()}`, {
          signal: abortController.signal,
          // Cookies are sent automatically by the browser
        });
        if (!response.ok) throw new Error('Failed to fetch candidates');
        const data = await response.json();
        setCandidates(data.candidates);
        setTotalCount(data.pagination.totalCount);
        setTotalPages(data.pagination.totalPages);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted');
          return;
        }
        console.error('Error fetching candidates:', error);
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCandidates();

    return () => {
      abortController.abort();
    };
  }, [filters, currentPage]);

  // Export candidates to CSV
  const exportToCSV = async () => {
    setExporting(true);
    try {
      // Build query with current filters (no pagination for export)
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });

      const response = await fetch(`/api/admin/candidates/export?${params.toString()}`, {
        // Cookies are sent automatically by the browser
      });
      if (!response.ok) throw new Error('Failed to export CSV');

      // Get the blob and create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `candidates-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export candidates. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <AdminCandidatesPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Candidate Management</h1>
              <p className="mt-2 text-gray-600">
                View and export all candidate profiles
              </p>
            </div>
            <button
              onClick={exportToCSV}
              disabled={exporting || loading || candidates.length === 0}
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
                  Export CSV
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Skills Filter */}
            <div>
              <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-1">
                Skills
              </label>
              <input
                id="skills"
                type="text"
                maxLength={500}
                value={filters.skills}
                onChange={(e) => updateFilters('skills', e.target.value)}
                placeholder="e.g., react, python"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              />
            </div>

            {/* Location Filter */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                id="location"
                type="text"
                maxLength={500}
                value={filters.location}
                onChange={(e) => updateFilters('location', e.target.value)}
                placeholder="e.g., Austin, TX"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              />
            </div>

            {/* Employment Type Filter */}
            <div>
              <label htmlFor="employmentType" className="block text-sm font-medium text-gray-700 mb-1">
                Employment Type
              </label>
              <select
                id="employmentType"
                value={filters.employmentType}
                onChange={(e) => updateFilters('employmentType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              >
                <option value="">All Types</option>
                <option value="full_time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="open_to_all">Open to All</option>
              </select>
            </div>

            {/* Availability Filter */}
            <div>
              <label htmlFor="availabilityStatus" className="block text-sm font-medium text-gray-700 mb-1">
                Availability
              </label>
              <select
                id="availabilityStatus"
                value={filters.availabilityStatus}
                onChange={(e) => updateFilters('availabilityStatus', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              >
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="not_available">Not Available</option>
                <option value="employed">Employed</option>
              </select>
            </div>

            {/* Student Status Filter */}
            <div>
              <label htmlFor="isStudent" className="block text-sm font-medium text-gray-700 mb-1">
                Student Status
              </label>
              <select
                id="isStudent"
                value={filters.isStudent}
                onChange={(e) => updateFilters('isStudent', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
              >
                <option value="">All</option>
                <option value="true">Students Only</option>
                <option value="false">Non-Students</option>
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          {(Object.values(filters).some((v) => v !== '')) && (
            <div className="mt-4">
              <button
                onClick={() => {
                  const clearedFilters = {
                    skills: '',
                    location: '',
                    employmentType: '',
                    availabilityStatus: '',
                    isStudent: '',
                  };
                  setFilters(clearedFilters);
                  setCurrentPage(1);
                  router.push(pathname);
                }}
                className="text-sm text-[#00E5FF] hover:text-blue-800 min-h-[44px] inline-flex items-center px-2 py-2"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            {loading ? (
              'Loading candidates...'
            ) : (
              <>
                Showing <strong>{candidates.length}</strong> of <strong>{totalCount}</strong> candidate{totalCount !== 1 ? 's' : ''}
              </>
            )}
          </p>
        </div>

        {/* Candidates Table */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : candidates.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <EmptyState
              icon={<Users className="w-16 h-16" strokeWidth={1.5} />}
              title="No candidates found"
              description="We couldn't find any candidates matching your search criteria. Try adjusting your filters or check back later."
              action={{
                label: "Clear All Filters",
                onClick: () => {
                  const clearedFilters = {
                    skills: '',
                    location: '',
                    employmentType: '',
                    availabilityStatus: '',
                    isStudent: '',
                  };
                  setFilters(clearedFilters);
                  setCurrentPage(1);
                  router.push(pathname);
                },
              }}
              suggestions={[
                "Using fewer filters",
                "Searching for more general skills",
                "Trying different locations",
                "Removing employment type restrictions"
              ]}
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
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Skills
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {candidates.map((candidate) => (
                    <tr key={candidate.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/candidates/${candidate.id}`}
                          className="text-sm font-medium text-[#00E5FF] hover:text-blue-800"
                        >
                          {candidate.name}
                        </Link>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {candidate.isStudent && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                              Student
                            </span>
                          )}
                          {candidate.isGraduate && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                              Graduate
                            </span>
                          )}
                          {candidate.resumeUrl && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              Resume
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{candidate.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{candidate.location || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">
                          {candidate.skills && candidate.skills.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {candidate.skills.slice(0, 3).map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700"
                                >
                                  {skill}
                                </span>
                              ))}
                              {candidate.skills.length > 3 && (
                                <span className="text-xs text-gray-500">
                                  +{candidate.skills.length - 3} more
                                </span>
                              )}
                            </div>
                          ) : (
                            'N/A'
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            candidate.availabilityStatus === 'available'
                              ? 'bg-green-100 text-green-800'
                              : candidate.availabilityStatus === 'employed'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {candidate.availabilityStatus === 'available'
                              ? 'Available'
                              : candidate.availabilityStatus === 'employed'
                              ? 'Employed'
                              : 'Not Available'}
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {candidate.employmentType === 'full_time'
                              ? 'Full-time'
                              : candidate.employmentType === 'contract'
                              ? 'Contract'
                              : candidate.employmentType === 'freelance'
                              ? 'Freelance'
                              : 'Open to All'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/candidates/${candidate.id}`}
                            className="text-sm text-[#00E5FF] hover:text-blue-800 font-medium"
                          >
                            View Profile
                          </Link>
                          {candidate.resumeUrl && (
                            <a
                              href={candidate.resumeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-gray-600 hover:text-gray-900"
                              title="Download Resume"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </a>
                          )}
                        </div>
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

export default function AdminCandidatesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <AdminCandidatesPageContent />
    </Suspense>
  );
}
