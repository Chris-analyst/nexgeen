import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db/drizzle';
import { lessons, lessonProgress, courses, enrollments } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';
import { LessonCompleteButton } from '@/components/lesson-complete-button';

interface LessonPageProps {
  params: {
    id: string;
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { id: lessonId } = await params;
  const user = await getUser();

  // Get lesson details (simple query without nested relations to avoid RSC serialization issues)
  const lessonResults = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (lessonResults.length === 0) {
    notFound();
  }

  const lesson = lessonResults[0];

  // Get course for this lesson
  const courseResults = await db
    .select()
    .from(courses)
    .where(eq(courses.id, lesson.courseId))
    .limit(1);

  if (courseResults.length === 0) {
    notFound();
  }

  const course = courseResults[0];
  const programId = course.programId;

  // Check if user is enrolled in the program or is an admin
  let isEnrolled = false;
  if (user) {
    // Admins have access to all lessons
    if (user.role === 'admin') {
      isEnrolled = true;
    } else {
      const enrollmentResults = await db
        .select()
        .from(enrollments)
        .where(
          and(
            eq(enrollments.userId, user.id),
            eq(enrollments.programId, programId)
          )
        )
        .limit(1);

      isEnrolled = enrollmentResults.length > 0;
    }
  }

  // If not enrolled, redirect to programs page with message
  if (!isEnrolled) {
    redirect(`/programs?enrollmentRequired=true&programId=${programId}`);
  }

  // Check if lesson is already completed by this user
  let isCompleted = false;
  if (user) {
    const progressResults = await db
      .select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, user.id),
          eq(lessonProgress.lessonId, lessonId)
        )
      )
      .limit(1);

    // Safely handle empty results to avoid RSC serialization issues
    if (progressResults.length > 0) {
      const progress = progressResults[0];
      isCompleted = progress.isCompleted === true;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        {/* Lesson Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {lesson.title}
              </h1>
              <p className="text-sm text-gray-600">
                Duration: {lesson.durationMinutes} minutes
              </p>
            </div>
            {isCompleted && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                ✓ Completed
              </span>
            )}
          </div>
        </div>

        {/* Mark as Complete Button */}
        {user && (
          <LessonCompleteButton
            lessonId={lessonId}
            isCompleted={isCompleted}
          />
        )}

        {/* Lesson Content */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          {/* Video Embed */}
          {lesson.videoUrl && (
            <div className="mb-8">
              <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
                <iframe
                  src={lesson.videoUrl.replace('watch?v=', 'embed/')}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Lesson Content */}
          <div className="prose max-w-prose">
            <div className="whitespace-pre-wrap">{lesson.content}</div>
          </div>

          {/* Resources */}
          {lesson.resources && typeof lesson.resources === 'object' && Object.keys(lesson.resources).length > 0 && (
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Lesson Resources</h3>
              <ul className="space-y-1 text-sm text-blue-800">
                {Object.entries(lesson.resources).map(([key, value]) => {
                  const url = typeof value === 'string' ? value : value.url;
                  const label = typeof value === 'string' ? key : value.name || key;
                  return (
                    <li key={key}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Authentication Notice */}
        {!user && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6 text-center">
            <p className="text-yellow-800 mb-4">
              Please sign in to track your progress and mark lessons as complete.
            </p>
            <a
              href={`/sign-in?returnTo=%2Flessons%2F${lessonId}`}
              className="inline-block bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 transition-colors duration-200 ease-in-out duration-200 ease-in-out"
            >
              Sign In
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
