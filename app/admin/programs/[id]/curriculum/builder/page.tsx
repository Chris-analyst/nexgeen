'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { ChevronUp, ChevronDown, Save, ArrowLeft, BookOpen, Video, Plus, Trash2, Edit, Copy } from 'lucide-react';

interface Lesson {
  id: string;
  title: string;
  content?: string;
  videoUrl?: string;
  durationMinutes?: number;
  orderIndex: number;
}

interface Course {
  id: string;
  title: string;
  description?: string;
  durationMinutes?: number;
  orderIndex: number;
  lessons: Lesson[];
}

interface Program {
  id: string;
  title: string;
  courses: Course[];
}

export default function CurriculumBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const programId = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Add Course modal state
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDescription, setNewCourseDescription] = useState('');
  const [newCourseDuration, setNewCourseDuration] = useState('');
  const [addingCourse, setAddingCourse] = useState(false);

  // Add Lesson modal state
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('');
  const [addingLesson, setAddingLesson] = useState(false);

  // Duplicate course state
  const [duplicatingCourseId, setDuplicatingCourseId] = useState<string | null>(null);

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
                    content: l.content,
                    videoUrl: l.videoUrl,
                    durationMinutes: l.durationMinutes,
                    orderIndex: l.orderIndex,
                  }));
                }

                return {
                  id: course.id,
                  title: course.title,
                  description: course.description,
                  durationMinutes: course.durationMinutes,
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

  // Add Course
  const handleAddCourse = async () => {
    if (!newCourseTitle.trim()) {
      setError('Course title is required');
      return;
    }

    setAddingCourse(true);
    setError('');

    try {
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId,
          title: newCourseTitle,
          description: newCourseDescription || undefined,
          durationMinutes: newCourseDuration ? parseInt(newCourseDuration) : undefined,
        }),
      });

      if (response.ok) {
        const newCourse = await response.json();

        // Add to local state
        setProgram((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            courses: [
              ...prev.courses,
              {
                ...newCourse,
                lessons: [],
              },
            ],
          };
        });

        // Reset form
        setNewCourseTitle('');
        setNewCourseDescription('');
        setNewCourseDuration('');
        setShowAddCourse(false);
        setSuccessMessage('Course added successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to add course');
      }
    } catch (err) {
      console.error('Error adding course:', err);
      setError('Failed to add course');
    } finally {
      setAddingCourse(false);
    }
  };

  // Add Lesson
  const handleAddLesson = async () => {
    if (!newLessonTitle.trim()) {
      setError('Lesson title is required');
      return;
    }

    if (!selectedCourseId) {
      setError('No course selected');
      return;
    }

    setAddingLesson(true);
    setError('');

    try {
      const response = await fetch(`/api/courses/${selectedCourseId}/lessons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newLessonTitle,
          content: newLessonContent || undefined,
          videoUrl: newLessonVideoUrl || undefined,
          durationMinutes: newLessonDuration ? parseInt(newLessonDuration) : undefined,
        }),
      });

      if (response.ok) {
        const newLesson = await response.json();

        // Add to local state
        setProgram((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            courses: prev.courses.map((course) => {
              if (course.id === selectedCourseId) {
                return {
                  ...course,
                  lessons: [...course.lessons, newLesson],
                };
              }
              return course;
            }),
          };
        });

        // Reset form
        setNewLessonTitle('');
        setNewLessonContent('');
        setNewLessonVideoUrl('');
        setNewLessonDuration('');
        setShowAddLesson(false);
        setSelectedCourseId(null);
        setSuccessMessage('Lesson added successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to add lesson');
      }
    } catch (err) {
      console.error('Error adding lesson:', err);
      setError('Failed to add lesson');
    } finally {
      setAddingLesson(false);
    }
  };

  // Open Add Lesson modal for a specific course
  const openAddLesson = (courseId: string) => {
    setSelectedCourseId(courseId);
    setShowAddLesson(true);
  };

  // Duplicate Course
  const handleDuplicateCourse = async (courseId: string) => {
    setDuplicatingCourseId(courseId);
    setError('');

    try {
      const response = await fetch(`/api/courses/${courseId}/duplicate`, {
        method: 'POST',
      });

      if (response.ok) {
        const duplicatedCourse = await response.json();

        // Reload the curriculum to show the duplicated course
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
                  content: l.content,
                  videoUrl: l.videoUrl,
                  durationMinutes: l.durationMinutes,
                  orderIndex: l.orderIndex,
                }));
              }

              return {
                id: course.id,
                title: course.title,
                description: course.description,
                durationMinutes: course.durationMinutes,
                orderIndex: course.orderIndex,
                lessons: lessons.sort((a: Lesson, b: Lesson) => a.orderIndex - b.orderIndex),
              };
            })
          );

          setProgram((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              courses: coursesWithLessons.sort((a: Course, b: Course) => a.orderIndex - b.orderIndex),
            };
          });
        }

        setSuccessMessage('Course duplicated successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to duplicate course');
      }
    } catch (err) {
      console.error('Error duplicating course:', err);
      setError('Failed to duplicate course');
    } finally {
      setDuplicatingCourseId(null);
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
                <h1 className="text-3xl font-bold text-gray-900">Curriculum Builder</h1>
                <p className="text-sm text-gray-600 mt-1">Program: {program.title}</p>
              </div>
            </div>
          </div>
          <Button onClick={() => router.push(`/admin/programs/${programId}/curriculum`)}>
            View Curriculum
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

        {/* Add Course Button */}
        <div className="mb-6">
          <Button onClick={() => setShowAddCourse(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Course
          </Button>
        </div>

        {/* Courses and Lessons */}
        <div className="space-y-6">
          {program.courses.length === 0 ? (
            <Card className="p-12 text-center">
              <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
              <p className="text-gray-600 mb-4">
                Start building your curriculum by adding the first course.
              </p>
              <Button onClick={() => setShowAddCourse(true)}>Add Your First Course</Button>
            </Card>
          ) : (
            program.courses.map((course, courseIndex) => (
              <Card key={course.id} className="p-6">
                {/* Course Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    <BookOpen className="h-5 w-5 text-gray-400" />
                    <h2 className="text-xl font-semibold text-gray-900">{course.title}</h2>
                    {course.description && (
                      <p className="text-sm text-gray-500">{course.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDuplicateCourse(course.id)}
                      disabled={duplicatingCourseId === course.id}
                      className="gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      {duplicatingCourseId === course.id ? 'Duplicating...' : 'Duplicate'}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => openAddLesson(course.id)}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Lesson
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
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-md group"
                      >
                        <div className="flex items-center gap-2 flex-1">
                          <Video className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-700">{lesson.title}</span>
                          {lesson.durationMinutes && (
                            <span className="text-xs text-gray-500">
                              ({lesson.durationMinutes} min)
                            </span>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => router.push(`/admin/lessons/${lesson.id}/edit`)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="ml-8 text-sm text-gray-500">No lessons in this course yet.</p>
                )}
              </Card>
            ))
          )}
        </div>

        {/* Add Course Modal */}
        {showAddCourse && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="p-6 w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Add New Course</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <Input
                    value={newCourseTitle}
                    onChange={(e) => setNewCourseTitle(e.target.value)}
                    placeholder="e.g., Introduction to React"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <Textarea
                    value={newCourseDescription}
                    onChange={(e) => setNewCourseDescription(e.target.value)}
                    placeholder="Course description..."
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes)
                  </label>
                  <Input
                    type="number"
                    value={newCourseDuration}
                    onChange={(e) => setNewCourseDuration(e.target.value)}
                    placeholder="e.g., 120"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddCourse(false);
                      setNewCourseTitle('');
                      setNewCourseDescription('');
                      setNewCourseDuration('');
                      setError('');
                    }}
                    disabled={addingCourse}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleAddCourse} disabled={addingCourse}>
                    {addingCourse ? 'Adding...' : 'Add Course'}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Add Lesson Modal */}
        {showAddLesson && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-semibold mb-4">Add New Lesson</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <Input
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    placeholder="e.g., Getting Started"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Content
                  </label>
                  <Textarea
                    value={newLessonContent}
                    onChange={(e) => setNewLessonContent(e.target.value)}
                    placeholder="Lesson content..."
                    rows={4}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video URL
                  </label>
                  <Input
                    value={newLessonVideoUrl}
                    onChange={(e) => setNewLessonVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes)
                  </label>
                  <Input
                    type="number"
                    value={newLessonDuration}
                    onChange={(e) => setNewLessonDuration(e.target.value)}
                    placeholder="e.g., 15"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddLesson(false);
                      setNewLessonTitle('');
                      setNewLessonContent('');
                      setNewLessonVideoUrl('');
                      setNewLessonDuration('');
                      setError('');
                    }}
                    disabled={addingLesson}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleAddLesson} disabled={addingLesson}>
                    {addingLesson ? 'Adding...' : 'Add Lesson'}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
