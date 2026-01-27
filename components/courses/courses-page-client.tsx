'use client';

import { useState, useEffect } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import CourseCard from './course-card';
import CourseModal from './course-modal';

interface Course {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  lessonCount: number;
  level: string;
  category: string;
  programTitle: string;
  programThumbnailUrl: string | null;
  programSelfPacedPrice: string;
  programDiscountPercentage: number | null;
  programDiscountValidUntil: string | null;
  averageRating: string;
  reviewCount: number;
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
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<CourseDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl">
          Dive deep into specific topics with our comprehensive courses.
          Each course is part of a larger program designed to help you master in-demand skills.
        </p>
      </div>

      {/* Course Grid - Responsive: 1 mobile, 2 tablet, 3 desktop, 4 large desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            {...course}
            onViewCourse={handleViewCourse}
          />
        ))}
      </div>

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
