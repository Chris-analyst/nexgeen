'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import CourseCard from './course-card';
import CourseModal from './course-modal';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  lessonCount: number;
  studentCount: number;
  level: string;
  category: string;
  programTitle: string;
  programThumbnailUrl: string | null;
  programSelfPacedPrice: string;
  programDiscountPercentage: number | null;
  programDiscountValidUntil: string | null;
  averageRating: number;
  reviewCount: number;
  language: string;
  hasCertificate: boolean;
  prerequisites: Array<{ courseId: string } | { requirement: string }> | null;
  learningOutcomes: string[] | null;
  updatedAt: string | null;
  price: string;
}

interface CourseDetail extends Course {
  level: string;
  category: string;
  language: string;
  hasCertificate: boolean;
  programId: string;
  programDescription: string;
  programInstructorAvatarUrl: string | null;
  programInstructorLedPrice: string;
  programType: string;
  programWhatsIncluded: string[] | null;
  programDiscountPercentage: number;
  programDiscountValidUntil: string | null;
  // Feature #400: Individual course price
  price: string;
  // Feature #319: Modules support
  modules: Array<{
    id: string;
    title: string;
    description: string | null;
    orderIndex: number;
    lessons: Array<{
      id: string;
      title: string;
      content: string;
      videoUrl: string | null;
      durationMinutes: number;
      orderIndex: number;
      resources: Array<{ name: string; url: string }> | null;
    }>;
  }>;
  lessons: Array<{
    id: string;
    title: string;
    content: string;
    videoUrl: string | null;
    durationMinutes: number;
    orderIndex: number;
    resources: Array<{ name: string; url: string }> | null;
  }>;
  // Feature #335: Enrollment count (social proof)
  enrollmentCount: number;
}

interface CoursesPageClientProps {
  initialCourses: Course[];
}

/**
 * CoursesPageClient Component
 *
 * Client-side logic for the courses browsing page.
 * Manages course data, modal state, and course selection.
 */
export default function CoursesPageClient({ initialCourses }: CoursesPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<CourseDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  // Pagination state
  const coursesPerPage = 12;
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Sync currentPage with URL parameter on mount and when URL changes
  useEffect(() => {
    const pageParam = searchParams.get('page');
    const pageFromUrl = pageParam ? Math.max(1, parseInt(pageParam, 10)) : 1;
    setCurrentPage(pageFromUrl);
  }, [searchParams]);

  // Define category display names
  const categoryNames: Record<string, string> = {
    all: 'All Categories',
    cad: 'CAD & Design',
    fea_analysis: 'FEA & Analysis',
    design: 'Design',
    programming: 'Programming',
    management: 'Management',
    other: 'Other'
  };

  // Define level display names
  const levelNames: Record<string, string> = {
    all: 'All Levels',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced'
  };

  // Filter courses based on search query, category, and level (real-time filtering)
  const filteredCourses = useMemo(() => {
    let filtered = courses;

    // Apply category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((course) => course.category === selectedCategory);
    }

    // Apply level filter
    if (selectedLevel !== 'all') {
      filtered = filtered.filter((course) => course.level === selectedLevel);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((course) => {
        const titleMatch = course.title.toLowerCase().includes(query);
        const descriptionMatch = course.description.toLowerCase().includes(query);
        const programMatch = course.programTitle.toLowerCase().includes(query);
        return titleMatch || descriptionMatch || programMatch;
      });
    }

    return filtered;
  }, [courses, searchQuery, selectedCategory, selectedLevel]);

  // Pagination logic
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  const paginatedCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * coursesPerPage;
    const endIndex = startIndex + coursesPerPage;
    return filteredCourses.slice(startIndex, endIndex);
  }, [filteredCourses, currentPage, coursesPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedLevel]);

  // Update URL when page changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (currentPage === 1) {
      params.delete('page');
    } else {
      params.set('page', currentPage.toString());
    }
    const newUrl = params.toString() ? `/courses?${params.toString()}` : '/courses';
    router.replace(newUrl, { scroll: false });
  }, [currentPage, searchParams, router]);

  const handleViewCourse = async (courseId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) {
        throw new Error('Failed to load course details');
      }
      const courseDetail: CourseDetail = await response.json();
      setSelectedCourse(courseDetail);
      setIsModalOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course');
      console.error('Error loading course:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Delay clearing the course to allow close animation to complete
    setTimeout(() => {
      setSelectedCourse(null);
    }, 200);
  };

  if (courses.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              No Courses Available
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Check back soon for new courses!
            </p>
          </div>
        </div>
      </div>
    );
  }

  const hasResults = filteredCourses.length > 0;
  const hasActiveSearch = searchQuery.trim().length > 0;

  return (
    <>
      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-8 flex items-center gap-4">
            <LoadingSpinner size="lg" />
            <span className="text-gray-900">Loading course details...</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-12">
        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
          Explore Our Courses
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mb-8">
          Dive deep into specific topics with our comprehensive courses.
          Each course is part of a larger program designed to help you master in-demand skills.
        </p>

        {/* Search Bar - Feature #355 & Category Filter - Feature #356 & Level Filter - Feature #357 */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          {/* Search Input */}
          <div className="flex-1 w-full lg:max-w-2xl">
            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search courses by title, description, or program..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                           placeholder-gray-500 dark:placeholder-gray-400
                           transition-all duration-200"
                aria-label="Search courses"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600
                             dark:hover:text-gray-200 transition-colors"
                  aria-label="Clear search"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Dropdown */}
          <div className="w-full lg:w-auto">
            <div className="relative">
              <Filter
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
                aria-hidden="true"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full lg:w-auto pl-12 pr-10 py-3 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                           appearance-none cursor-pointer
                           transition-all duration-200 min-w-[220px]"
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                <option value="cad">CAD & Design</option>
                <option value="fea_analysis">FEA & Analysis</option>
                <option value="design">Design</option>
                <option value="programming">Programming</option>
                <option value="management">Management</option>
                <option value="other">Other</option>
              </select>
              {/* Custom arrow icon */}
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Level Filter Dropdown - Feature #357 */}
          <div className="w-full lg:w-auto">
            <div className="relative">
              <Filter
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
                aria-hidden="true"
              />
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full lg:w-auto pl-12 pr-10 py-3 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                           appearance-none cursor-pointer
                           transition-all duration-200 min-w-[220px]"
                aria-label="Filter by level"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              {/* Custom arrow icon */}
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Results Message */}
        {(hasActiveSearch || selectedCategory !== 'all' || selectedLevel !== 'all') && (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            {hasResults ? (
              <>
                {(() => {
                  const filters = [];
                  if (selectedCategory !== 'all') filters.push(`category "${categoryNames[selectedCategory]}"`);
                  if (selectedLevel !== 'all') filters.push(`level "${levelNames[selectedLevel]}"`);
                  if (hasActiveSearch) filters.push(`search "${searchQuery}"`);

                  const filterText = filters.length > 1
                    ? filters.slice(0, -1).join(', ') + ' and ' + filters[filters.length - 1]
                    : filters[0];

                  return <>Found {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} matching {filterText}</>;
                })()}
              </>
            ) : (
              <>
                {(() => {
                  const filters = [];
                  if (selectedCategory !== 'all') filters.push(`category "${categoryNames[selectedCategory]}"`);
                  if (selectedLevel !== 'all') filters.push(`level "${levelNames[selectedLevel]}"`);
                  if (hasActiveSearch) filters.push(`search "${searchQuery}"`);

                  const filterText = filters.length > 1
                    ? filters.slice(0, -1).join(', ') + ' and ' + filters[filters.length - 1]
                    : filters[0];

                  return <>No courses found matching {filterText}</>;
                })()}
              </>
            )}
          </p>
        )}
      </div>

      {/* Course Grid - Responsive: 1 mobile, 2 tablet, 3 desktop */}
      {hasResults ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedCourses.map((course, index) => (
              <CourseCard
                key={course.id}
                {...course}
                onViewCourse={handleViewCourse}
                index={index} // Feature #361: Pass index for priority loading
              />
            ))}
          </div>

          {/* Pagination Controls - Feature #360 */}
          {totalPages > 1 && (
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Page Indicator */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing {((currentPage - 1) * coursesPerPage) + 1} to {Math.min(currentPage * coursesPerPage, filteredCourses.length)} of {filteredCourses.length} courses
              </div>

              {/* Pagination Buttons */}
              <div className="flex items-center gap-2">
                {/* Previous Button */}
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-gray-600
                             bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                             hover:bg-gray-50 dark:hover:bg-gray-700
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white dark:disabled:hover:bg-gray-800
                             transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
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
                        onClick={() => setCurrentPage(pageNum)}
                        className={`min-w-[40px] h-10 px-3 rounded-lg font-medium transition-all duration-200
                                   focus:outline-none focus:ring-2 focus:ring-blue-500
                                   ${
                                     currentPage === pageNum
                                       ? 'bg-blue-600 text-white hover:bg-blue-700'
                                       : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                                   }`}
                        aria-label={`Go to page ${pageNum}`}
                        aria-current={currentPage === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                {/* Next Button */}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-gray-600
                             bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                             hover:bg-gray-50 dark:hover:bg-gray-700
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white dark:disabled:hover:bg-gray-800
                             transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Next page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Current Page Info */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Page <span className="font-semibold text-gray-900 dark:text-white">{currentPage}</span> of <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
            <Search className="text-gray-400 dark:text-gray-500" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No courses found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {hasActiveSearch || selectedCategory !== 'all' || selectedLevel !== 'all'
              ? `Try adjusting your search or selecting different filters`
              : 'Try selecting different filters'}
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedLevel('all');
            }}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg
                       transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500
                       focus:ring-offset-2"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
          {error}
        </div>
      )}

      {/* Course Modal */}
      <CourseModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
