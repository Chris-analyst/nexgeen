'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Plus, Trash2, Edit, Save, FolderOpen, Video, FileText, ChevronDown, ChevronRight } from 'lucide-react';

interface Module {
  id: string;
  title: string;
  description: string | null;
  orderIndex: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl: string | null;
  durationMinutes: number;
  orderIndex: number;
  moduleId: string | null;
}

interface Course {
  id: string;
  title: string;
  description: string;
}

export default function CourseCurriculumPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [unassignedLessons, setUnassignedLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // UI State
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [showAddModule, setShowAddModule] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [selectedModuleForLesson, setSelectedModuleForLesson] = useState<string | null>(null);

  // Form state
  const [moduleForm, setModuleForm] = useState({ title: '', description: '' });
  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    videoUrl: '',
    durationMinutes: '',
  });

  useEffect(() => {
    fetchCourseData();
  }, [params.id]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/courses/${params.id}/curriculum`);
      if (response.ok) {
        const data = await response.json();
        setCourse(data.course);
        setModules(data.modules || []);
        setUnassignedLessons(data.unassignedLessons || []);
      }
    } catch (error) {
      console.error('Failed to load course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddModule = async () => {
    try {
      setSaving(true);
      const response = await fetch(`/api/admin/courses/${params.id}/modules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(moduleForm),
      });

      if (response.ok) {
        setShowAddModule(false);
        setModuleForm({ title: '', description: '' });
        fetchCourseData();
      }
    } catch (error) {
      console.error('Failed to add module:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddLesson = async () => {
    try {
      setSaving(true);
      const response = await fetch(`/api/admin/courses/${params.id}/lessons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lessonForm,
          moduleId: selectedModuleForLesson,
        }),
      });

      if (response.ok) {
        setShowAddLesson(false);
        setLessonForm({ title: '', content: '', videoUrl: '', durationMinutes: '' });
        setSelectedModuleForLesson(null);
        fetchCourseData();
      }
    } catch (error) {
      console.error('Failed to add lesson:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm('Delete this module and all its lessons?')) return;

    try {
      const response = await fetch(`/api/admin/courses/${params.id}/modules/${moduleId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchCourseData();
      }
    } catch (error) {
      console.error('Failed to delete module:', error);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Delete this lesson?')) return;

    try {
      const response = await fetch(`/api/admin/courses/${params.id}/lessons/${lessonId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchCourseData();
      }
    } catch (error) {
      console.error('Failed to delete lesson:', error);
    }
  };

  const toggleModule = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/admin/courses')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Course Curriculum</h1>
          <p className="mt-2 text-sm text-gray-600">
            {course?.title} - Organize your content with modules and lessons
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mb-6 flex gap-3">
          <Button onClick={() => setShowAddModule(true)} className="bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90">
            <Plus className="w-4 h-4 mr-2" />
            Add Module
          </Button>
          <Button onClick={() => setShowAddLesson(true)} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Lesson
          </Button>
        </div>

        {/* Add Module Form */}
        {showAddModule && (
          <Card className="mb-6 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-lg">Add New Module</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Module Title *
                </label>
                <Input
                  value={moduleForm.title}
                  onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                  placeholder="e.g., Introduction to CAD Basics"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <Textarea
                  value={moduleForm.description}
                  onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                  placeholder="Brief description of what this module covers..."
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddModule} disabled={saving || !moduleForm.title}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Adding...' : 'Add Module'}
                </Button>
                <Button variant="outline" onClick={() => setShowAddModule(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Add Lesson Form */}
        {showAddLesson && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-lg">Add New Lesson</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assign to Module (Optional)
                </label>
                <select
                  value={selectedModuleForLesson || ''}
                  onChange={(e) => setSelectedModuleForLesson(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33]"
                >
                  <option value="">-- No Module (Unassigned Lesson) --</option>
                  {modules.map((module) => (
                    <option key={module.id} value={module.id}>
                      {module.title}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Lessons can be added directly to the course or organized within modules
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lesson Title *
                </label>
                <Input
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="e.g., Understanding the Interface"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content / Lesson Text *
                </label>
                <Textarea
                  value={lessonForm.content}
                  onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  placeholder="Lesson content, instructions, or reading material..."
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video URL (Optional)
                  </label>
                  <Input
                    value={lessonForm.videoUrl}
                    onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes) *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={lessonForm.durationMinutes}
                    onChange={(e) => setLessonForm({ ...lessonForm, durationMinutes: e.target.value })}
                    placeholder="30"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddLesson} disabled={saving || !lessonForm.title || !lessonForm.content || !lessonForm.durationMinutes}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Adding...' : 'Add Lesson'}
                </Button>
                <Button variant="outline" onClick={() => setShowAddLesson(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Modules and Lessons */}
        <div className="space-y-4">
          {modules.map((module) => (
            <Card key={module.id} className="overflow-hidden">
              <div
                className="p-4 bg-gray-50 border-b cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => toggleModule(module.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    {expandedModules.has(module.id) ? (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                    <FolderOpen className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{module.title}</h3>
                      {module.description && (
                        <p className="text-sm text-gray-600 mt-1">{module.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteModule(module.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>

              {expandedModules.has(module.id) && (
                <div className="p-4 space-y-2">
                  {module.lessons.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">
                      No lessons yet. Add your first lesson!
                    </p>
                  ) : (
                    module.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between p-3 bg-white border rounded-lg hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {lesson.videoUrl ? (
                            <Video className="w-4 h-4 text-blue-500" />
                          ) : (
                            <FileText className="w-4 h-4 text-gray-500" />
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 text-sm">{lesson.title}</p>
                            <p className="text-xs text-gray-500">
                              {lesson.durationMinutes} min
                              {lesson.videoUrl && ' • Has video'}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteLesson(lesson.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </Card>
          ))}

          {/* Unassigned Lessons */}
          {unassignedLessons.length > 0 && (
            <Card className="overflow-hidden">
              <div className="p-4 bg-gray-50 border-b">
                <h3 className="font-semibold text-gray-900">Unassigned Lessons</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Lessons not in any module
                </p>
              </div>
              <div className="p-4 space-y-2">
                {unassignedLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between p-3 bg-white border rounded-lg"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      {lesson.videoUrl ? (
                        <Video className="w-4 h-4 text-blue-500" />
                      ) : (
                        <FileText className="w-4 h-4 text-gray-500" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{lesson.title}</p>
                        <p className="text-xs text-gray-500">{lesson.durationMinutes} min</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteLesson(lesson.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {modules.length === 0 && unassignedLessons.length === 0 && (
            <Card className="p-12">
              <div className="text-center">
                <FolderOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No content yet</h3>
                <p className="text-gray-600 mb-4">
                  Start building your course by adding modules and lessons
                </p>
                <div className="flex justify-center gap-3">
                  <Button onClick={() => setShowAddModule(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Module
                  </Button>
                  <Button onClick={() => setShowAddLesson(true)} variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Lesson
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Continue Button */}
        <div className="mt-8 flex justify-end">
          <Button
            onClick={() => router.push('/admin/courses')}
            className="bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90"
          >
            Done - Back to Courses
          </Button>
        </div>
      </div>
    </div>
  );
}
