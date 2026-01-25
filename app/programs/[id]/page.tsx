'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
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
  thumbnailUrl: string;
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
    async function fetchProgram() {
      try {
        const response = await fetch(`/api/programs/${params.id}`);
        if (!response.ok) {
          if (response.status === 404) {
            notFound();
          }
          throw new Error('Failed to fetch program');
        }
        const data = await response.json();
        setProgram(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      fetchProgram();
    }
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
          <div className="text-center">
            <p className="text-red-600 dark:text-red-400">Error: {error || 'Program not found'}</p>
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
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
            {/* Thumbnail */}
            {program.thumbnailUrl && (
              <div className="relative h-64 bg-gradient-to-br from-blue-500 to-purple-600">
                <img
                  src={program.thumbnailUrl}
                  alt={program.title}
                  className="w-full h-full object-cover"
                />
                {program.isFeatured && (
                  <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold">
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
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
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
