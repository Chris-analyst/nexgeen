import { notFound } from 'next/navigation';
import { db } from '@/lib/db/drizzle';
import { lessons } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

interface LessonPageProps {
  params: {
    id: string;
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const lessonId = params.id;

  // Try using findFirst
  const lesson = await db.query.lessons.findFirst({
    where: eq(lessons.id, lessonId),
  });

  if (!lesson) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-4xl font-bold">{lesson.title}</h1>
      <p className="mt-4">This lesson requires enrollment to access.</p>
    </div>
  );
}
