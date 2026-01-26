'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import CurriculumAccordion from './curriculum-accordion';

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
}

export default function ProgramDetailsPage() {
  const params = useParams();
  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    async function fetchProgram() {
      try {
        const response = await fetch(`/api/programs/${params.id}`, {
          signal: abortController.signal,
        });
        if (!response.ok) {
          if (response.status === 404 || response.status === 400) {
            notFound();
          }
          throw new Error('Program not found or invalid ID');
        }
        const data = await response.json();
        setProgram(data);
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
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
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {program.title}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 max-w-3xl">
                {program.description}
              </p>

              {/* What's Included */}
              {program.whatsIncluded && program.whatsIncluded.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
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

              {/* Pricing */}
              <div className="flex items-center gap-6 mb-6">
                <div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">
                    ${program.selfPacedPrice}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Self-Paced
                  </div>
                </div>
                {program.instructorLedPrice && program.type !== 'self_paced' && (
                  <div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white">
                      ${program.instructorLedPrice}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Instructor-Led
                    </div>
                  </div>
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
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            Curriculum
          </h2>

          <CurriculumAccordion
            programId={program.id}
            courses={program.courses}
          />
        </div>
      </div>
    </div>
  );
}
