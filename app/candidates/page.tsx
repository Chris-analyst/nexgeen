'use client';

import { useState, useEffect, useRef, useCallback, Suspense, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CandidatesGridSkeleton } from '@/components/candidates/candidates-skeleton';

interface Candidate {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  location: string | null;
  skills: string[];
  employmentType: string;
  availabilityStatus: string;
  isStudent: boolean;
  isGraduate: boolean;
  about: string | null;
  experience: Array<{ company: string; role: string; duration: string }> | null;
  phone: string | null;
}

// Feature #306: Helper function to calculate total years of experience
function calculateTotalYearsOfExperience(
  experience: Array<{ company: string; role: string; duration: string }> | null
): number {
  if (!experience || experience.length === 0) return 0;

  let totalYears = 0;
  for (const job of experience) {
    // Extract the number from duration strings like "3 years", "2 years", "1 year"
    const match = job.duration.match(/(\d+)\s*years?/i);
    if (match) {
      totalYears += parseInt(match[1], 10);
    }
  }

  return totalYears;
}

interface PaginatedResponse {
  candidates: Candidate[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

function CandidatesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [savedCandidates, setSavedCandidates] = useState<Set<string>>(new Set());
  const [savingCandidateId, setSavingCandidateId] = useState<string | null>(null);

  // Feature #129: Prevent rapid click issues with debouncing
  const [isModalAnimating, setIsModalAnimating] = useState(false);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Feature #306: Calculate total years of experience for the selected candidate
  const totalYearsExperience = useMemo(() => {
    if (!selectedCandidate?.experience || selectedCandidate.experience.length === 0) {
      return 0;
    }

    let total = 0;
    for (const job of selectedCandidate.experience) {
      const match = job.duration.match(/(\d+)\s*years?/i);
      if (match) {
        total += parseInt(match[1], 10);
      }
    }
    return total;
  }, [selectedCandidate]);

  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1', 10));
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [filters, setFilters] = useState({
    skills: searchParams.get('skills') || '',
    location: searchParams.get('location') || '',
    employmentType: searchParams.get('employmentType') || '',
    availabilityStatus: searchParams.get('availabilityStatus') || '',
    isStudent: searchParams.get('isStudent') || '',
  });

  // Detect mobile screen size for responsive pagination
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Feature #126 & #171: Hybrid filter persistence
  // - URL params always work (primary mechanism)
  // - localStorage saves filters for restoration when returning from navigation
  // - localStorage restored only when NO URL params present (user navigated back)
  useEffect(() => {
    // Check if searchParams has any filter values (not page)
    const hasUrlParams = ['skills', 'location', 'employmentType', 'availabilityStatus', 'isStudent']
      .some(key => searchParams.get(key));

    if (!hasUrlParams) {
      // Feature #126: No URL params means user navigated from different page
      // Try to restore filters from localStorage
      try {
        const savedFilters = localStorage.getItem('candidates-filters');
        if (savedFilters) {
          const parsed = JSON.parse(savedFilters);
          // Only restore if saved filters exist
          if (parsed && Object.values(parsed).some(v => v !== '')) {
            console.log('Feature #126: Restoring filters from localStorage:', parsed);
            setFilters(parsed);

            // Update URL with restored filters
            const params = new URLSearchParams();
            Object.entries(parsed).forEach(([k, v]) => {
              if (v) params.set(k, v);
            });
            params.set('page', '1');
            const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
            router.push(newUrl, { scroll: false });
          }
        }
      } catch (error) {
        console.error('Error restoring filters from localStorage:', error);
      }
    }
  }, [searchParams, pathname, router]);

  // Update URL when filters change
  const updateFilters = (key: string, value: string) => {
    // Feature #177: Trim whitespace from filter values
    // Whitespace-only searches should be treated as empty
    let trimmedValue = value.trim();

    // Feature #179: Limit search query length to prevent HTTP 431 errors
    // URLs longer than ~2000 characters can cause issues with browsers/servers
    // We limit individual filter values to 500 characters to prevent DOS attacks
    const MAX_FILTER_LENGTH = 500;
    if (trimmedValue.length > MAX_FILTER_LENGTH) {
      // Truncate to max length and continue (graceful degradation)
      trimmedValue = trimmedValue.substring(0, MAX_FILTER_LENGTH);
    }

    const newFilters = { ...filters, [key]: trimmedValue };
    setFilters(newFilters);

    // CRITICAL: Reset to page 1 when filters change (Feature #172)
    setCurrentPage(1);

    // Build query string
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set('page', '1'); // Always reset to page 1

    // Update URL without causing a full navigation
    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: false });

    // Feature #126: Save filters to localStorage for persistence across navigation
    try {
      localStorage.setItem('candidates-filters', JSON.stringify(newFilters));
    } catch (error) {
      console.error('Error saving filters to localStorage:', error);
    }
  };

  // Update page number and URL
  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);

    // Build query string with current filters and new page
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set('page', page.toString());

    // Update URL
    const newUrl = `${pathname}${params.toString() ? '?' + params.toString() : ''}`;
    router.push(newUrl, { scroll: true }); // Scroll to top when changing pages

    // Feature #126: Save filters to localStorage for persistence across navigation
    try {
      localStorage.setItem('candidates-filters', JSON.stringify(filters));
      localStorage.setItem('candidates-page', page.toString());
    } catch (error) {
      console.error('Error saving filters to localStorage:', error);
    }
  };

  // Feature #247: Export filtered candidates to CSV
  const exportToCSV = async () => {
    setExporting(true);
    try {
      // Build query string with current filters (no pagination for export)
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });

      const response = await fetch(`/api/candidates/export?${params.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to export candidates');
      }

      // Get the CSV content
      const csvContent = await response.text();

      // Create a blob and download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `candidates-export-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting candidates:', error);
      alert('Failed to export candidates. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // Feature #311: Check if a candidate is saved
  const checkIfSaved = async (candidateId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/saved-candidates?candidateId=${candidateId}`);
      if (!response.ok) return false;
      const data = await response.json();
      return data.isSaved || false;
    } catch (error) {
      console.error('Error checking if candidate is saved:', error);
      return false;
    }
  };

  // Feature #311: Toggle save/unsave candidate
  const toggleSaveCandidate = async (candidateId: string) => {
    setSavingCandidateId(candidateId);

    try {
      const isCurrentlySaved = savedCandidates.has(candidateId);

      if (isCurrentlySaved) {
        // Unsave the candidate
        const response = await fetch(`/api/saved-candidates?candidateId=${candidateId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setSavedCandidates(prev => {
            const newSet = new Set(prev);
            newSet.delete(candidateId);
            return newSet;
          });
        }
      } else {
        // Save the candidate
        const response = await fetch('/api/saved-candidates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ candidateId }),
        });

        if (response.ok) {
          setSavedCandidates(prev => new Set(prev).add(candidateId));
        } else if (response.status === 401) {
          // User not authenticated
          alert('Please log in to save candidates');
        }
      }
    } catch (error) {
      console.error('Error toggling save candidate:', error);
    } finally {
      setSavingCandidateId(null);
    }
  };

  // Feature #311: Handle contact candidate (open mailto)
  const handleContactCandidate = (candidate: Candidate) => {
    const email = candidate.email;
    const subject = encodeURIComponent(`Inquiry about ${candidate.name}'s profile`);
    const body = encodeURIComponent(`Hi ${candidate.name.split(' ')[0]},\n\nI came across your profile and am interested in learning more about your background and experience.\n\nBest regards`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  // Feature #129: Safe modal open with debouncing to prevent rapid-click issues
  const openModal = useCallback((candidate: Candidate, triggerElement?: HTMLElement) => {
    // Prevent multiple rapid opens
    if (isModalAnimating) {
      return;
    }

    // Clear any existing timeout
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }

    setIsModalAnimating(true);

    // Store trigger reference for focus return
    if (triggerElement) {
      triggerRef.current = triggerElement;
    }

    setSelectedCandidate(candidate);

    // Reset animation lock after animation completes (200ms match with transition)
    clickTimeoutRef.current = setTimeout(() => {
      setIsModalAnimating(false);
      clickTimeoutRef.current = null;
    }, 200);
  }, [isModalAnimating]);

  // Feature #129: Safe modal close with debouncing
  const closeModal = useCallback(() => {
    // Prevent multiple rapid closes
    if (isModalAnimating || !selectedCandidate) {
      return;
    }

    // Clear any existing timeout
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }

    setIsModalAnimating(true);
    setSelectedCandidate(null);

    // Reset animation lock after animation completes
    clickTimeoutRef.current = setTimeout(() => {
      setIsModalAnimating(false);
      clickTimeoutRef.current = null;
    }, 200);
  }, [isModalAnimating, selectedCandidate]);

  // Fetch candidates when filters or page changes
  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    const fetchCandidates = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params.set(k, v);
        });
        params.set('page', currentPage.toString());
        params.set('limit', '9'); // 9 candidates per page (3x3 grid)

        const response = await fetch(`/api/candidates?${params.toString()}`, {
          signal: abortController.signal,
        });
        if (!response.ok) throw new Error('Failed to fetch candidates');
        const data: PaginatedResponse = await response.json();
        setCandidates(data.candidates);
        setTotalCount(data.pagination.totalCount);
        setTotalPages(data.pagination.totalPages);
      } catch (error) {
        // Feature #240: Ignore aborted requests (user navigated away)
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted due to navigation');
          return;
        }
        console.error('Error fetching candidates:', error);
      } finally {
        // Feature #240: Only update loading state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCandidates();

    // Feature #240: Cleanup function - abort request if component unmounts
    // or if filters/page changes (triggers new effect)
    return () => {
      abortController.abort();
    };
  }, [filters, currentPage]);

  // Feature #311: Check if candidate is saved when modal opens
  useEffect(() => {
    if (!selectedCandidate) return;

    const checkSavedStatus = async () => {
      const isSaved = await checkIfSaved(selectedCandidate.id);
      if (isSaved) {
        setSavedCandidates(prev => new Set(prev).add(selectedCandidate.id));
      } else {
        setSavedCandidates(prev => {
          const newSet = new Set(prev);
          newSet.delete(selectedCandidate.id);
          return newSet;
        });
      }
    };

    checkSavedStatus();
  }, [selectedCandidate]);

  // Feature #223: Focus trap and keyboard handling for modal
  useEffect(() => {
    if (!selectedCandidate || !modalRef.current) return;

    // Store the element that opened the modal
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement && activeElement.tagName === 'BUTTON') {
      triggerRef.current = activeElement;
    }

    // Focus the modal
    modalRef.current.focus();

    // Handle Tab key to trap focus within modal
    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const modal = modalRef.current;
      if (!modal) return;

      // Get all focusable elements within the modal
      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstFocusable = focusableElements[0] as HTMLElement;
      const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

      // If Shift+Tab on first element, move to last
      if (e.shiftKey && document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
      // If Tab on last element, move to first
      else if (!e.shiftKey && document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    };

    // Handle ESC key to close modal
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    // Add event listeners
    document.addEventListener('keydown', handleTabKey);
    document.addEventListener('keydown', handleEscapeKey);

    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    // Cleanup: return focus to trigger element and restore scroll
    return () => {
      document.removeEventListener('keydown', handleTabKey);
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = '';

      // Return focus to the trigger element
      if (triggerRef.current) {
        triggerRef.current.focus();
      }
    };
  }, [selectedCandidate, closeModal]);

  // Feature #129: Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#001A33] focus:text-[#F8FF00] focus:rounded-md focus:font-semibold focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:ring-offset-2"
      >
        Skip to main content
      </a>

      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Browse Candidates</h1>
          <p className="mt-2 text-gray-600">
            Find the perfect talent for your team
          </p>
        </div>
      </div>

      <div id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                  setCurrentPage(1); // Reset to page 1
                  router.push(pathname);

                  // Feature #136: Clear filters from localStorage
                  try {
                    localStorage.removeItem('candidates-filters');
                    localStorage.removeItem('candidates-page');
                  } catch (error) {
                    console.error('Error clearing filters from localStorage:', error);
                  }
                }}
                className="text-sm text-[#00E5FF] hover:text-blue-800 min-h-[44px] inline-flex items-center px-2 py-2"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {loading ? (
              'Loading candidates...'
            ) : (
              <>
                Showing <strong>{candidates.length}</strong> of <strong>{totalCount}</strong> candidate{totalCount !== 1 ? 's' : ''}
              </>
            )}
          </p>
          <div className="flex items-center gap-4">
            {!loading && totalPages > 1 && (
              <p className="text-sm text-gray-600">
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
              </p>
            )}
            {/* Feature #247: Export CSV button */}
            {!loading && candidates.length > 0 && (
              <button
                onClick={exportToCSV}
                disabled={exporting}
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
              >
                {exporting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Exporting...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export CSV
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Candidates Grid */}
        {loading ? (
          <CandidatesGridSkeleton />
        ) : candidates.length === 0 ? (
          <div className="text-center py-12">
            {/* Empty State Icon */}
            <div className="flex justify-center mb-4">
              <svg
                className="w-16 h-16 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            {/* Main Message */}
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No candidates found
            </h3>

            {/* Suggestion Message */}
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              We couldn't find any candidates matching your search criteria. Try{' '}
              <span className="font-medium">broadening your search</span> by:
            </p>

            {/* Suggestions List */}
            <div className="max-w-md mx-auto text-left bg-gray-50 rounded-lg p-4 mb-6">
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-[#00E5FF] mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Using fewer filters</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-[#00E5FF] mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Searching for more general skills (e.g., "javascript" instead of "react hooks")</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-[#00E5FF] mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Trying different keywords</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-[#00E5FF] mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Removing location or employment type restrictions</span>
                </li>
              </ul>
            </div>

            {/* Clear Filters Button */}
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
                setCurrentPage(1); // Reset to page 1
                router.push(pathname);

                // Feature #136: Clear filters from localStorage
                try {
                  localStorage.removeItem('candidates-filters');
                  localStorage.removeItem('candidates-page');
                } catch (error) {
                  console.error('Error clearing filters from localStorage:', error);
                }
              }}
              className="px-6 py-3 bg-[#001A33] text-white rounded-md hover:bg-blue-700 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out font-medium inline-flex items-center min-h-[44px]"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {candidates.map((candidate) => (
              <motion.div
                key={candidate.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
                onClick={() => {
                  openModal(candidate, document.activeElement as HTMLElement);
                }}
              >
                {/* Name and Location */}
                <div className="mb-3">
                  <h3
                    className="text-lg font-semibold text-gray-900 truncate"
                    title={candidate.name}
                  >
                    {candidate.name}
                  </h3>
                  {candidate.location && (
                    <p className="text-sm text-gray-600 flex items-center mt-1 truncate" title={candidate.location}>
                      <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{candidate.location}</span>
                    </p>
                  )}
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-3">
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

                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 truncate max-w-[120px]" title={
                    candidate.employmentType === 'full_time'
                      ? 'Full-time'
                      : candidate.employmentType === 'contract'
                      ? 'Contract'
                      : candidate.employmentType === 'freelance'
                      ? 'Freelance'
                      : 'Open to All'
                  }>
                    {candidate.employmentType === 'full_time'
                      ? 'Full-time'
                      : candidate.employmentType === 'contract'
                      ? 'Contract'
                      : candidate.employmentType === 'freelance'
                      ? 'Freelance'
                      : 'Open to All'}
                  </span>

                  {candidate.isGraduate ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Graduate
                    </span>
                  ) : candidate.isStudent && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      Student
                    </span>
                  )}
                </div>

                {/* Skills */}
                {candidate.skills && candidate.skills.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {candidate.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700 truncate max-w-[150px]"
                          title={skill}
                        >
                          {skill}
                        </span>
                      ))}
                      {candidate.skills.length > 4 && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                          +{candidate.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Description Preview */}
                {candidate.about && (
                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                    {candidate.about}
                  </p>
                )}

                {/* View Profile Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openModal(candidate, e.currentTarget);
                  }}
                  className="w-full mt-2 px-4 py-3 bg-[#001A33] text-white rounded-md hover:bg-blue-700 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out text-sm font-medium min-h-[44px] flex items-center justify-center"
                >
                  View Profile
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center">
            <div className="flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto max-w-full">
              {/* Previous Button */}
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-2 sm:px-4 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out min-h-[44px] flex-shrink-0"
              >
                <span className="hidden sm:inline">Previous</span>
                <span className="sm:hidden">‹</span>
              </button>

              {/* Page Numbers - Show fewer on mobile */}
              <div className="flex items-center gap-1 overflow-x-auto">
                {Array.from({ length: Math.min(totalPages, isMobile ? 3 : 5) }, (_, i) => {
                  let pageNum: number;
                  const maxPages = isMobile ? 3 : 5;
                  if (totalPages <= maxPages) {
                    pageNum = i + 1;
                  } else if (currentPage <= 2) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 1) {
                    pageNum = totalPages - maxPages + 1 + i;
                  } else {
                    pageNum = currentPage - 1 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`min-w-[44px] px-2 sm:px-3 py-3 border rounded-md text-sm font-medium transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out min-h-[44px] flex-shrink-0${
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

              {/* Next Button */}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-2 sm:px-4 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out min-h-[44px] flex-shrink-0"
              >
                <span className="hidden sm:inline">Next</span>
                <span className="sm:hidden">›</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Candidate Modal */}
      <AnimatePresence>
        {selectedCandidate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-0 sm:p-4"
            onClick={closeModal}
          >
            <motion.div
              ref={modalRef}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto m-0 sm:m-4"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`modal-title-${selectedCandidate.id}`}
              tabIndex={-1}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      {selectedCandidate.avatarUrl ? (
                        <img
                          src={selectedCandidate.avatarUrl}
                          alt={selectedCandidate.name}
                          className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-gray-200 flex items-center justify-center">
                          <svg
                            className="w-12 h-12 text-gray-400"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Name, Job Title, and Badges */}
                    <div className="flex-1">
                      <h2
                        id={`modal-title-${selectedCandidate.id}`}
                        className="text-2xl font-bold text-gray-900 truncate"
                        title={selectedCandidate.name}
                      >
                        {selectedCandidate.name}
                      </h2>
                      {/* Feature #305: Display job title under name */}
                      {selectedCandidate.experience && selectedCandidate.experience.length > 0 && (
                        <p
                          className="text-sm font-normal text-gray-600 truncate mt-1"
                          title={selectedCandidate.experience[0].role}
                        >
                          {selectedCandidate.experience[0].role}
                        </p>
                      )}

                      {/* Badges - moved to header for better layout */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          selectedCandidate.availabilityStatus === 'available'
                            ? 'bg-green-100 text-green-800'
                            : selectedCandidate.availabilityStatus === 'employed'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {selectedCandidate.availabilityStatus === 'available'
                            ? 'Available'
                            : selectedCandidate.availabilityStatus === 'employed'
                            ? 'Employed'
                            : 'Not Available'}
                        </span>

                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {selectedCandidate.employmentType === 'full_time'
                            ? 'Full-time'
                            : selectedCandidate.employmentType === 'contract'
                            ? 'Contract'
                            : selectedCandidate.employmentType === 'freelance'
                            ? 'Freelance'
                            : 'Open to All'}
                        </span>

                        {selectedCandidate.isGraduate ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                            Graduate
                          </span>
                        ) : selectedCandidate.isStudent && (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                            Student
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200 ease-in-out p-2 -m-2 min-w-[44px] min-h-[44px] flex items-center justify-center flex-shrink-0"
                    aria-label="Close modal"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-5">
                {/* Feature #310: Contact Information Section - now includes location */}
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Contact Information</h3>

                  {/* Email */}
                  <div className="mb-2">
                    <p className="text-sm text-gray-600 truncate" title={selectedCandidate.email}>{selectedCandidate.email}</p>
                  </div>

                  {/* Feature #307: Phone number (masked) */}
                  {selectedCandidate.phone && (
                    <div className="mb-2">
                      <p className="text-sm text-gray-600 flex items-center">
                        <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span>{selectedCandidate.phone}</span>
                      </p>
                    </div>
                  )}

                  {/* Feature #310: Location moved to Contact Information section */}
                  {selectedCandidate.location && (
                    <div className="mb-2">
                      <p className="text-sm text-gray-600 flex items-center truncate" title={selectedCandidate.location}>
                        <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="truncate">{selectedCandidate.location}</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Feature #310: Experience & Rate section with proper section title */}
                {totalYearsExperience > 0 && (
                  <div className="mb-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Experience & Rate</h3>
                    <p className="text-sm text-gray-600 flex items-center">
                      <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{totalYearsExperience} {totalYearsExperience === 1 ? 'year' : 'years'} experience</span>
                    </p>
                  </div>
                )}

                {/* Feature #310: About section with improved spacing */}
                {selectedCandidate.about && (
                  <div className="mb-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">About</h3>
                    <p className="text-sm text-gray-600">{selectedCandidate.about}</p>
                  </div>
                )}

                {/* Feature #310: Skills section with improved spacing */}
                {selectedCandidate.skills && selectedCandidate.skills.length > 0 && (
                  <div className="mb-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCandidate.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-gray-100 text-gray-700 truncate max-w-[300px]"
                          title={skill}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => selectedCandidate && handleContactCandidate(selectedCandidate)}
                    className="flex-1 px-4 py-3 bg-[#001A33] text-white rounded-md hover:bg-blue-700 active:bg-blue-800 transition-colors duration-200 ease-in-out font-medium min-h-[44px]"
                  >
                    Contact Candidate
                  </button>
                  <button
                    onClick={() => selectedCandidate && toggleSaveCandidate(selectedCandidate.id)}
                    disabled={savingCandidateId === selectedCandidate.id}
                    className={`flex-1 px-4 py-3 rounded-md font-medium min-h-[44px] transition-all duration-200 ease-in-out ${
                      savedCandidates.has(selectedCandidate.id)
                        ? 'bg-[#001A33] text-white border-[#001A33]'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50 active:bg-gray-100'
                    } ${savingCandidateId === selectedCandidate.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {savingCandidateId === selectedCandidate.id
                      ? 'Saving...'
                      : savedCandidates.has(selectedCandidate.id)
                      ? 'Saved ✓'
                      : 'Save to Favorites'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CandidatesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <CandidatesPageContent />
    </Suspense>
  );
}
