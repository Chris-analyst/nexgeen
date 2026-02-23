import { db } from '@/lib/db/drizzle';
import { courses, lessons, programs, enrollments } from '@/lib/db/schema';
import { desc, eq, count } from 'drizzle-orm';
import CoursesPageClient from '@/components/courses/courses-page-client';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Courses - NexGeen',
  description: 'Browse our comprehensive courses and master in-demand tech skills.'
};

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

export default async function CoursesPage() {
  // Fetch all courses with their programs
  const allCourses = await db
    .select({
      id: courses.id,
      title: courses.title,
      description: courses.description,
      durationMinutes: courses.durationMinutes,
      level: courses.level,
      category: courses.category,
      language: courses.language,
      hasCertificate: courses.hasCertificate,
      prerequisites: courses.prerequisites,
      learningOutcomes: courses.learningOutcomes,
      updatedAt: courses.updatedAt,
      programId: courses.programId,
      programTitle: programs.title,
      programThumbnailUrl: programs.thumbnailUrl,
      programSelfPacedPrice: programs.selfPacedPrice,
      programDiscountPercentage: programs.discountPercentage,
      programDiscountValidUntil: programs.discountValidUntil,
      averageRating: courses.averageRating,
      reviewCount: courses.reviewCount,
      price: courses.price,
    })
    .from(courses)
    .innerJoin(programs, eq(courses.programId, programs.id))
    .orderBy(desc(courses.createdAt));

  // Count lessons and enrollments for each course
  const coursesWithLessonCount = await Promise.all(
    allCourses.map(async (course) => {
      const courseLessons = await db
        .select({ id: lessons.id })
        .from(lessons)
        .where(eq(lessons.courseId, course.id));

      // Count enrollments for the program
      const [enrollmentResult] = await db
        .select({ count: count() })
        .from(enrollments)
        .where(eq(enrollments.programId, course.programId));

      return {
        id: String(course.id),
        title: course.title,
        description: course.description,
        durationMinutes: Number(course.durationMinutes),
        lessonCount: courseLessons.length,
        studentCount: enrollmentResult?.count || 0,
        level: course.level,
        category: course.category,
        language: course.language,
        hasCertificate: course.hasCertificate,
        prerequisites: course.prerequisites,
        learningOutcomes: course.learningOutcomes,
        updatedAt: course.updatedAt ? String(course.updatedAt) : null,
        programTitle: course.programTitle,
        programThumbnailUrl: course.programThumbnailUrl,
        programSelfPacedPrice: String(course.programSelfPacedPrice),
        programDiscountPercentage: course.programDiscountPercentage,
        programDiscountValidUntil: course.programDiscountValidUntil ? String(course.programDiscountValidUntil) : null,
        averageRating: Number(course.averageRating),
        reviewCount: Number(course.reviewCount),
        price: String(course.price),
      };
    })
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <Suspense fallback={
          <div className="flex justify-center items-center py-32">
            <Loader2 className="animate-spin h-8 w-8 text-[#001A33]" />
          </div>
        }>
          <CoursesPageClient initialCourses={coursesWithLessonCount} />
        </Suspense>
      </div>
    </div>
  );
}
