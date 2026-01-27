'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound, useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import CurriculumAccordion from './curriculum-accordion';
import { useCart } from '@/lib/cart/cart-context';
import { CartItem } from '@/lib/types/cart';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import dynamic from 'next/dynamic';

// Feature #337: Dynamically import CourseModal to avoid SSR issues
const CourseModal = dynamic(() => import('@/components/courses/course-modal'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 rounded-lg h-96" />,
});

interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  lessons: Lesson[];
}

interface Cohort {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  capacity: number;
  currentEnrollment: number;
  status: string;
}

interface Program {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  selfPacedPrice: string;
  instructorLedPrice: string;
  type: string;
  isFeatured: boolean;
  whatsIncluded: string[];
  courses: Course[];
  priceId?: string;
  cohorts?: Cohort[];
}

export default function ProgramDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToCart, removeFromCart, isInCart } = useCart();
  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  // Feature #337: State for course modal
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Feature #85: State for instructor-led application flow
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [applicationError, setApplicationError] = useState<string | null>(null);

  // Feature #369: Read programType from URL params, default to 'self_paced'
  // This ensures the pricing matches the selected format from the programs page
  const [programType, setProgramType] = useState<'self_paced' | 'instructor_led'>('self_paced');

  useEffect(() => {
    // Read program type from URL on mount and when URL changes
    const typeParam = searchParams.get('type');
    if (typeParam === 'self_paced' || typeParam === 'instructor_led') {
      setProgramType(typeParam);
    }
  }, [searchParams]);

  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    async function fetchProgram() {
      try {
        // Fetch program data
        const programResponse = await fetch(`/api/programs/${params.id}`, {
          signal: abortController.signal,
        });
        if (!programResponse.ok) {
          if (programResponse.status === 404 || programResponse.status === 400) {
            notFound();
          }
          throw new Error('Program not found or invalid ID');
        }
        const data = await programResponse.json();
        setProgram(data);

        // Check authentication status
        const authResponse = await fetch('/api/auth/check', {
          signal: abortController.signal,
        });
        setIsAuthenticated(authResponse.ok);
      } catch (err) {
        // Feature #240: Ignore aborted requests (user navigated away)
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('Request aborted due to navigation');
          return;
        }
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        // Feature #240: Only update loading state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (params.id) {
      fetchProgram();
    }

    // Feature #240: Cleanup function - abort request if component unmounts or programId changes
    return () => {
      abortController.abort();
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-300">Loading program...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <svg
                className="mx-auto h-32 w-32 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Unable to Load Program
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              {error || 'We encountered an issue while loading this program.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/programs"
                className="px-6 py-3 bg-[#001A33] text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 ease-in-out font-medium"
              >
                Browse All Programs
              </a>

              <a
                href="/"
                className="px-6 py-3 border border-gray-300 text-gray-700 dark:text-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 ease-in-out font-medium"
              >
                Go to Homepage
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalLessons = program.courses.reduce((sum, c) => sum + c.lessons.length, 0);
  const totalMinutes = program.courses.reduce((sum, c) => sum + c.durationMinutes, 0);
  const inCart = program ? isInCart(program.id) : false;

  // Feature #369: Calculate price based on selected program type
  // This ensures the cart uses the correct pricing for the selected format
  const price = programType === 'self_paced'
    ? parseFloat(program.selfPacedPrice)
    : parseFloat(program.instructorLedPrice);

  const handleAddToCart = () => {
    if (!program) return;

    setIsAdding(true);

    // Feature #369: Pass programType to cart so the correct price is used for checkout
    const item: CartItem = {
      programId: program.id,
      title: program.title,
      description: program.description,
      thumbnailUrl: program.thumbnailUrl || undefined,
      price,
      priceId: program.priceId || 'price_1StViuPJEvpHpmA9bbqrkrJ3',
      programType, // Feature #369: Include the selected format type
    };

    addToCart(item);

    setTimeout(() => {
      setIsAdding(false);
    }, 500);
  };

  const handleRemoveFromCart = () => {
    if (!program) return;

    setIsRemoving(true);
    removeFromCart(program.id);

    setTimeout(() => {
      setIsRemoving(false);
    }, 500);
  };

  // Feature #337: Handle course click to open modal
  const handleCourseClick = async (courseId: string) => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (response.ok) {
        const courseData = await response.json();
        setSelectedCourse(courseData);
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error('Error fetching course details:', error);
    }
  };

  // Feature #337: Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Breadcrumb Navigation - Feature #54 */}
        <Breadcrumb
          items={[
            { label: 'Programs', href: '/programs' },
            { label: program.title } // Current page, no href
          ]}
        />

        {/* Program Header */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            {/* Thumbnail */}
            {program.thumbnailUrl && (
              <div className="relative h-64 sm:h-80 md:h-96 bg-gradient-to-br from-[#001A33] to-[#00E5FF] overflow-hidden">
                <Image
                  src={program.thumbnailUrl}
                  alt={program.title}
                  width={1200}
                  height={675}
                  className="w-full h-full object-cover"
                  loading="eager"
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1200px"
                  style={{ aspectRatio: '16/9' }}
                />
                {program.isFeatured && (
                  <div className="absolute top-4 right-4 bg-[#F8FF00] text-[#001A33] px-3 py-1 rounded-full text-sm font-semibold">
                    Featured
                  </div>
                )}
              </div>
            )}

            {/* Content */}
            <div className="p-8">
              {/* H1 - Primary heading: Largest and most prominent */}
              <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">
                {program.title}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 max-w-3xl">
                {program.description}
              </p>

              {/* What's Included */}
              {program.whatsIncluded && program.whatsIncluded.length > 0 && (
                <div className="mb-6">
                  {/* H3 - Tertiary heading: Smaller and less prominent */}
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    What's Included
                  </h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {program.whatsIncluded.map((item, index) => (
                      <li key={index} className="flex items-center text-gray-600 dark:text-gray-300">
                        <svg className="w-5 h-5 mr-2 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pricing - Feature #369: Show selected format pricing prominently */}
              <div className="mb-6">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Selected Format: <span className="font-semibold">{programType === 'self_paced' ? 'Self-Paced' : 'Instructor-Led'}</span>
                </div>
                <div className="text-5xl font-bold text-gray-900 dark:text-white">
                  {price === 0 ? 'Free' : `$${price % 1 === 0 ? price.toFixed(0) : price.toFixed(2)}`}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {programType === 'self_paced' ? 'One-time payment • Lifetime access' : 'Instructor-led • Live sessions included'}
                </div>
                {/* Show both prices with indicator for selected format */}
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <div className={`flex items-center gap-2 ${programType === 'self_paced' ? 'text-[#001A33] font-semibold' : 'text-gray-400'}`}>
                    <span className={`w-2 h-2 rounded-full ${programType === 'self_paced' ? 'bg-[#001A33]' : 'bg-gray-300'}`}></span>
                    Self-Paced: ${program.selfPacedPrice}
                  </div>
                  {program.instructorLedPrice && program.type !== 'self_paced' && (
                    <div className={`flex items-center gap-2 ${programType === 'instructor_led' ? 'text-[#001A33] font-semibold' : 'text-gray-400'}`}>
                      <span className={`w-2 h-2 rounded-full ${programType === 'instructor_led' ? 'bg-[#001A33]' : 'bg-gray-300'}`}></span>
                      Instructor-Led: ${program.instructorLedPrice}
                    </div>
                  )}
                </div>
              </div>

              {/* CTA Buttons - Primary and Secondary Actions */}
              <div className="mb-6">
                {isAuthenticated ? (
                  <div className="flex flex-col sm:flex-row gap-3">
                    {!inCart ? (
                      /* Primary CTA: Add to Cart - Most prominent */
                      <button
                        onClick={handleAddToCart}
                        disabled={isAdding}
                        className="flex-1 bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90 font-bold text-lg py-4 px-8 rounded-lg transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                      >
                        {isAdding ? (
                          <>
                            <LoadingSpinner size="sm" className="border-white border-t-transparent" />
                            Adding...
                          </>
                        ) : (
                          <>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Add to Cart - ${price}
                          </>
                        )}
                      </button>
                    ) : (
                      <>
                        {/* Secondary Action: Remove from Cart - Less prominent */}
                        <button
                          onClick={handleRemoveFromCart}
                          disabled={isRemoving}
                          className="px-6 py-3 border-2 border-[#001A33] text-[#001A33] hover:bg-[#001A33] hover:text-[#F8FF00] font-semibold rounded-lg transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {isRemoving ? (
                            <>
                              <LoadingSpinner size="sm" className="border-[#001A33] border-t-transparent" />
                              Removing...
                            </>
                          ) : (
                            'Remove from Cart'
                          )}
                        </button>
                        {/* Primary CTA: View Cart - Most prominent when item in cart */}
                        <button
                          onClick={() => router.push('/cart')}
                          className="flex-1 bg-[#00E5FF] text-[#001A33] hover:bg-[#00E5FF]/90 font-bold text-lg py-4 px-8 rounded-lg transition-all duration-200 ease-in-out flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          View Cart & Checkout
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  /* Secondary CTA: Sign In - Less prominent than primary actions */
                  <button
                    onClick={() => router.push(`/sign-in?redirect=/programs/${program.id}`)}
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors duration-200 ease-in-out flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                    Sign In to Enroll
                  </button>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {program.courses.length} Courses
                </div>
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  {totalLessons} Lessons
                </div>
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  {totalMinutes} Minutes
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Curriculum Section */}
        <div className="max-w-4xl mx-auto">
          {/* H2 - Secondary heading: Medium size, prominent but less than H1 */}
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Curriculum
          </h2>

          <CurriculumAccordion
            programId={program.id}
            courses={program.courses}
            onCourseClick={handleCourseClick}
          />
        </div>

        {/* Feature #85: Instructor-Led Application Section */}
        {(program.type === 'instructor_led' || program.type === 'both') && program.cohorts && program.cohorts.length > 0 && (
          <div className="max-w-4xl mx-auto mt-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Apply for Instructor-Led Session
            </h2>

            {/* Available Cohorts */}
            <div className="grid gap-6 mb-8">
              {program.cohorts.map((cohort) => (
                <div
                  key={cohort.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {cohort.name}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-300 mb-4">
                        <div>
                          <span className="font-medium">Start Date:</span>{' '}
                          {new Date(cohort.startDate).toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">End Date:</span>{' '}
                          {new Date(cohort.endDate).toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">Capacity:</span>{' '}
                          {cohort.currentEnrollment} / {cohort.capacity}
                          {cohort.currentEnrollment >= cohort.capacity && (
                            <span className="ml-2 text-red-600 font-semibold">(Full)</span>
                          )}
                        </div>
                      </div>
                      <div className="mb-4">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                          cohort.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                          cohort.status === 'active' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {cohort.status.charAt(0).toUpperCase() + cohort.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      {isAuthenticated ? (
                        <button
                          onClick={() => {
                            setSelectedCohort(cohort);
                            setShowApplicationForm(true);
                          }}
                          disabled={cohort.currentEnrollment >= cohort.capacity}
                          className="bg-[#001A33] text-white hover:bg-[#001A33]/90 font-semibold py-2 px-6 rounded-lg transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                        >
                          {cohort.currentEnrollment >= cohort.capacity ? 'Waitlist' : 'Apply Now'}
                        </button>
                      ) : (
                        <button
                          onClick={() => router.push(`/sign-in?redirect=/programs/${program.id}`)}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-6 rounded-lg transition-colors duration-200 ease-in-out"
                        >
                          Sign In to Apply
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Application Form Modal */}
            {showApplicationForm && selectedCohort && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Apply for {selectedCohort.name}
                      </h3>
                      <button
                        onClick={() => {
                          setShowApplicationForm(false);
                          setSelectedCohort(null);
                          setApplicationError(null);
                        }}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    {applicationSuccess ? (
                      <div className="text-center py-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          Application Submitted!
                        </h4>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                          Your application for <span className="font-semibold">{selectedCohort.name}</span> has been submitted successfully.
                          We'll review your application and get back to you soon.
                        </p>
                        <button
                          onClick={() => {
                            setShowApplicationForm(false);
                            setSelectedCohort(null);
                            setApplicationSuccess(false);
                          }}
                          className="bg-[#001A33] text-white hover:bg-[#001A33]/90 font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
                        >
                          Close
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        setIsApplying(true);
                        setApplicationError(null);

                        try {
                          const response = await fetch('/api/applications', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              cohortId: selectedCohort.id,
                            }),
                          });

                          const data = await response.json();

                          if (!response.ok) {
                            throw new Error(data.error || 'Failed to submit application');
                          }

                          setApplicationSuccess(true);
                        } catch (err) {
                          console.error('Application submission error:', err);
                          setApplicationError(err instanceof Error ? err.message : 'Failed to submit application');
                        } finally {
                          setIsApplying(false);
                        }
                      }}>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Cohort Details
                            </label>
                            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-2 text-sm">
                              <div>
                                <span className="font-medium">Cohort:</span> {selectedCohort.name}
                              </div>
                              <div>
                                <span className="font-medium">Dates:</span>{' '}
                                {new Date(selectedCohort.startDate).toLocaleDateString()} - {new Date(selectedCohort.endDate).toLocaleDateString()}
                              </div>
                              <div>
                                <span className="font-medium">Program:</span> {program.title}
                              </div>
                            </div>
                          </div>

                          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                            <p className="text-sm text-blue-800 dark:text-blue-200">
                              <strong>Note:</strong> Your application will be reviewed by the instructor. You'll receive a notification once your application is approved.
                            </p>
                          </div>

                          {applicationError && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                              <p className="text-sm text-red-800 dark:text-red-200">
                                {applicationError}
                              </p>
                            </div>
                          )}

                          <div className="flex gap-3 pt-4">
                            <button
                              type="submit"
                              disabled={isApplying}
                              className="flex-1 bg-[#001A33] text-white hover:bg-[#001A33]/90 font-semibold py-3 px-6 rounded-lg transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                              {isApplying ? (
                                <>
                                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                  Submitting...
                                </>
                              ) : (
                                'Submit Application'
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowApplicationForm(false);
                                setSelectedCohort(null);
                                setApplicationError(null);
                              }}
                              disabled={isApplying}
                              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Feature #337: Course Modal */}
        {selectedCourse && (
          <CourseModal
            course={selectedCourse}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            onCourseClick={handleCourseClick}
          />
        )}
      </div>
    </div>
  );
}
