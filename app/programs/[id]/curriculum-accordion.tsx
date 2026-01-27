'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Clock, BookOpen } from 'lucide-react';
import Link from 'next/link';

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

interface CurriculumAccordionProps {
  programId: string;
  courses: Course[];
  onCourseClick?: (courseId: string) => void; // Feature #337: Click handler for course modal
}

/**
 * CurriculumAccordion Component
 *
 * Displays course curriculum in expandable accordion format.
 * Accordion state persists across page refreshes using localStorage.
 *
 * Key feature for #138: State persistence
 * - Expanded/collapsed state saved to localStorage
 * - Restored on page load
 * - Unique key per program: `accordion-state-${programId}`
 */
export default function CurriculumAccordion({ programId, courses, onCourseClick }: CurriculumAccordionProps) {
  // localStorage key for this program's accordion state
  const STORAGE_KEY = `accordion-state-${programId}`;

  // Initialize state from localStorage or default all to collapsed (false)
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error reading accordion state from localStorage:', error);
    }

    // Default: all courses collapsed
    return {};
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expandedCourses));
    } catch (error) {
      console.error('Error saving accordion state to localStorage:', error);
    }
  }, [expandedCourses, STORAGE_KEY]);

  /**
   * Toggle accordion for a specific course
   * @param courseId - ID of the course to toggle
   */
  const toggleCourse = (courseId: string) => {
    setExpandedCourses((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  if (courses.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
        <p className="text-gray-600 dark:text-gray-300">No courses available for this program yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {courses.map((course) => {
        const isExpanded = expandedCourses[course.id] || false;

        return (
          <div
            key={course.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden"
          >
            {/* Course Header (Accordion Trigger) */}
            <div className="w-full px-6 py-4 flex items-center justify-between">
              <button
                onClick={() => toggleCourse(course.id)}
                className="flex-1 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 ease-in-out -mx-6 px-6 py-4 rounded"
                aria-expanded={isExpanded}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    )}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {course.title}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 ml-8">
                    {course.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <BookOpen className="w-4 h-4 mr-1" />
                    {course.lessons.length} lessons
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {course.durationMinutes}m
                  </div>
                </div>
              </button>

              {/* Feature #337: Course details button */}
              {onCourseClick && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCourseClick(course.id);
                  }}
                  className="ml-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                  aria-label="View course details"
                  title="View course details"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
              )}
            </div>

            {/* Course Content (Accordion Panel) */}
            {isExpanded && (
              <div className="border-t border-gray-200 dark:border-gray-700">
                <div className="px-6 py-4 space-y-2">
                  {course.lessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      href={`/lessons/${lesson.id}`}
                      className="flex items-center justify-between py-2 px-3 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 ease-in-out group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {lesson.title}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Clock className="w-3 h-3 mr-1" />
                        {lesson.durationMinutes}m
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
