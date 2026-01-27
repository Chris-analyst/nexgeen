'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronUp, ChevronDown, Save, ArrowLeft, BookOpen, Video } from 'lucide-react';

interface Lesson {
  id: string;
  title: string;
  orderIndex: number;
}

interface Course {
  id: string;
  title: string;
  orderIndex: number;
  lessons: Lesson[];
}

interface Program {
  id: string;
  title: string;
  courses: Course[];
}

export default function CurriculumPage() {
  const router = useRouter();
  const params = useParams();
  const programId = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Load program with courses and lessons
  useEffect(() => {
    async function loadCurriculum() {
      try {
        setLoading(true);
        const response = await fetch(`/api/programs/${programId}`);
        if (response.ok) {
          const data = await response.json();

          // Fetch courses separately
          const coursesRes = await fetch(`/api/courses?programId=${programId}`);
          if (coursesRes.ok) {
            const coursesData = await coursesRes.json();

            // Fetch lessons for each course
            const coursesWithLessons = await Promise.all(
              coursesData.map(async (course: any) => {
                const lessonsRes = await fetch(`/api/courses/${course.id}/lessons`);
                let lessons: Lesson[] = [];
                if (lessonsRes.ok) {
                  const lessonsData = await lessonsRes.json();
                  lessons = lessonsData.map((l: any) => ({
                    id: l.id,
                    title: l.title,
                    orderIndex: l.orderIndex,
                  }));
                }

                return {
                  id: course.id,
                  title: course.title,
                  orderIndex: course.orderIndex,
                  lessons: lessons.sort((a: Lesson, b: Lesson) => a.orderIndex - b.orderIndex),
                };
              })
            );

            setProgram({
              id: data.id,
              title: data.title,
              courses: coursesWithLessons.sort((a: Course, b: Course) => a.orderIndex - b.orderIndex),
            });
          }
        } else {
          setError('Failed to load program');
        }
      } catch (err) {
        console.error('Error loading curriculum:', err);
        setError('Failed to load curriculum');
      } finally {
        setLoading(false);
      }
    }

    loadCurriculum();
  }, [programId]);

  // Move course up
  const moveCourseUp = (index: number) => {
    if (!program || index === 0) return;

    const newCourses = [...program.courses];
    const temp = newCourses[index].orderIndex;
    newCourses[index].orderIndex = newCourses[index - 1].orderIndex;
    newCourses[index - 1].orderIndex = temp;

    // Swap positions in array
    [newCourses[index], newCourses[index - 1]] = [newCourses[index - 1], newCourses[index]];

    setProgram({ ...program, courses: newCourses });
  };

  // Move course down
  const moveCourseDown = (index: number) => {
    if (!program || index === program.courses.length - 1) return;

    const newCourses = [...program.courses];
    const temp = newCourses[index].orderIndex;
    newCourses[index].orderIndex = newCourses[index + 1].orderIndex;
    newCourses[index + 1].orderIndex = temp;

    // Swap positions in array
    [newCourses[index], newCourses[index + 1]] = [newCourses[index + 1], newCourses[index]];

    setProgram({ ...program, courses: newCourses });
  };

  // Move lesson up
  const moveLessonUp = (courseIndex: number, lessonIndex: number) => {
    if (!program || lessonIndex === 0) return;

    const newCourses = [...program.courses];
    const course = newCourses[courseIndex];
    const newLessons = [...course.lessons];

    const temp = newLessons[lessonIndex].orderIndex;
    newLessons[lessonIndex].orderIndex = newLessons[lessonIndex - 1].orderIndex;
    newLessons[lessonIndex - 1].orderIndex = temp;

    [newLessons[lessonIndex], newLessons[lessonIndex - 1]] = [
      newLessons[lessonIndex - 1],
      newLessons[lessonIndex],
    ];

    course.lessons = newLessons;
    newCourses[courseIndex] = course;
    setProgram({ ...program, courses: newCourses });
  };

  // Move lesson down
  const moveLessonDown = (courseIndex: number, lessonIndex: number) => {
    if (!program || lessonIndex === program.courses[courseIndex].lessons.length - 1) return;

    const newCourses = [...program.courses];
    const course = newCourses[courseIndex];
    const newLessons = [...course.lessons];

    const temp = newLessons[lessonIndex].orderIndex;
    newLessons[lessonIndex].orderIndex = newLessons[lessonIndex + 1].orderIndex;
    newLessons[lessonIndex + 1].orderIndex = temp;

    [newLessons[lessonIndex], newLessons[lessonIndex + 1]] = [
      newLessons[lessonIndex + 1],
      newLessons[lessonIndex],
    ];

    course.lessons = newLessons;
    newCourses[courseIndex] = course;
    setProgram({ ...program, courses: newCourses });
  };

  // Save changes
  const handleSave = async () => {
    if (!program) return;

    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      // Reorder courses
      const courseOrders = program.courses.map((c) => ({
        id: c.id,
        orderIndex: c.orderIndex,
      }));

      const coursesRes = await fetch('/api/courses/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId,
          courseOrders,
        }),
      });

      if (!coursesRes.ok) {
        throw new Error('Failed to reorder courses');
      }

      // Reorder lessons for each course
      for (const course of program.courses) {
        if (course.lessons.length === 0) continue;

        const lessonOrders = course.lessons.map((l) => ({
          id: l.id,
          orderIndex: l.orderIndex,
        }));

        const lessonsRes = await fetch('/api/lessons/reorder', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseId: course.id,
            lessonOrders,
          }),
        });

        if (!lessonsRes.ok) {
          throw new Error(`Failed to reorder lessons for course: ${course.title}`);
        }
      }

      setSuccessMessage('Curriculum order saved successfully!');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error saving curriculum:', err);
      setError('Failed to save curriculum order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading curriculum...</p>
        </div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Program not found</p>
          <Button onClick={() => router.push('/admin/programs')}>Back to Programs</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Edit Curriculum</h1>
                <p className="text-sm text-gray-600 mt-1">Program: {program.title}</p>
              </div>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving} className="min-w-[120px]">
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Order'}
          </Button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-md p-4">
            <p className="text-sm text-green-700 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-600 font-medium">{error}</p>
          </div>
        )}

        {/* Courses and Lessons */}
        <div className="space-y-6">
          {program.courses.map((course, courseIndex) => (
            <Card key={course.id} className="p-6">
              {/* Course Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3 flex-1">
                  <BookOpen className="h-5 w-5 text-gray-400" />
                  <h2 className="text-xl font-semibold text-gray-900">{course.title}</h2>
                  <span className="text-sm text-gray-500">
                    (Order: {course.orderIndex})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => moveCourseUp(courseIndex)}
                    disabled={courseIndex === 0}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => moveCourseDown(courseIndex)}
                    disabled={courseIndex === program.courses.length - 1}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Lessons */}
              {course.lessons.length > 0 ? (
                <div className="ml-8 space-y-2">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Lessons:</h3>
                  {course.lessons.map((lesson, lessonIndex) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div className="flex items-center gap-2 flex-1">
                        <Video className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{lesson.title}</span>
                        <span className="text-xs text-gray-500">
                          (Order: {lesson.orderIndex})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveLessonUp(courseIndex, lessonIndex)}
                          disabled={lessonIndex === 0}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveLessonDown(courseIndex, lessonIndex)}
                          disabled={lessonIndex === course.lessons.length - 1}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ml-8 text-sm text-gray-500">No lessons in this course yet.</p>
              )}
            </Card>
          ))}
        </div>

        {program.courses.length === 0 && (
          <Card className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-600 mb-4">
              This program doesn't have any courses. Add courses to build your curriculum.
            </p>
            <Button onClick={() => router.push('/admin/programs')}>Back to Programs</Button>
          </Card>
        )}
      </div>
    </div>
  );
}
