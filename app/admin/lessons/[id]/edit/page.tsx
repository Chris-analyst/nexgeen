'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Save, Video, Clock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string;
  videoUrl?: string;
  durationMinutes?: number;
  orderIndex: number;
  hasDraft: boolean;
  draftUpdatedAt: string | null;
}

export default function EditLessonPage() {
  const router = useRouter();
  const params = useParams();
  const lessonId = params.id as string;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');

  // Auto-save indicator
  const [showDraftWarning, setShowDraftWarning] = useState(false);

  // Load lesson data
  useEffect(() => {
    async function loadLesson() {
      try {
        setLoading(true);
        const response = await fetch(`/api/lessons/${lessonId}`);
        if (response.ok) {
          const data = await response.json();
          setLesson(data);

          // Load draft data if available, otherwise load published data
          setTitle(data.title || '');
          setContent(data.content || '');
          setVideoUrl(data.videoUrl || '');
          setDurationMinutes(data.durationMinutes?.toString() || '');

          // Show draft warning if there's unsaved draft
          if (data.hasDraft) {
            setShowDraftWarning(true);
            setSuccessMessage('You have an unsaved draft from ' + new Date(data.draftUpdatedAt).toLocaleTimeString());
          }
        } else {
          setError('Failed to load lesson');
        }
      } catch (err) {
        console.error('Error loading lesson:', err);
        setError('Failed to load lesson');
      } finally {
        setLoading(false);
      }
    }

    loadLesson();
  }, [lessonId]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!lesson || loading) return;

    const autoSaveInterval = setInterval(async () => {
      // Only auto-save if content has changed
      if (title || content || videoUrl || durationMinutes) {
        await saveDraft();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [lesson, title, content, videoUrl, durationMinutes, loading]);

  // Save draft function
  const saveDraft = async () => {
    if (!lesson) return;

    try {
      setAutoSaving(true);

      const response = await fetch(`/api/lessons/${lessonId}/draft`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || undefined,
          content: content || undefined,
          videoUrl: videoUrl || undefined,
          durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setLastSaved(new Date(data.draftUpdatedAt));
        setShowDraftWarning(true);
      } else {
        console.error('Failed to save draft');
      }
    } catch (err) {
      console.error('Error saving draft:', err);
    } finally {
      setAutoSaving(false);
    }
  };

  // Publish (save) function
  const handlePublish = async () => {
    if (!lesson) return;

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      // Publish the draft
      const response = await fetch(`/api/lessons/${lessonId}/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        setSuccessMessage('Lesson saved successfully!');
        setShowDraftWarning(false);
        setTimeout(() => setSuccessMessage(''), 3000);

        // Reload lesson data
        const lessonResponse = await fetch(`/api/lessons/${lessonId}`);
        if (lessonResponse.ok) {
          const data = await lessonResponse.json();
          setLesson(data);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to save lesson');
      }
    } catch (err) {
      console.error('Error saving lesson:', err);
      setError('Failed to save lesson');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-gray-900 mx-auto mb-4" />
          <p className="text-gray-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">Lesson not found</p>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Lesson</h1>
              <p className="text-sm text-gray-600 mt-1">
                Course ID: {lesson.courseId.slice(0, 8)}... • Order: {lesson.orderIndex}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Auto-save indicator */}
            {autoSaving && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Auto-saving...</span>
              </div>
            )}
            {lastSaved && !autoSaving && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Auto-saved {lastSaved.toLocaleTimeString()}</span>
              </div>
            )}
            <Button onClick={handlePublish} disabled={saving} className="gap-2">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Lesson
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Draft warning */}
        {showDraftWarning && (
          <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-yellow-800 font-medium">Unsaved Draft</p>
                <p className="text-sm text-yellow-700 mt-1">
                  {successMessage || 'Your changes are auto-saved as a draft. Click "Save Lesson" to publish them.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {successMessage && !showDraftWarning && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <p className="text-sm text-green-800 font-medium">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-600 font-medium">{error}</p>
          </div>
        )}

        {/* Form */}
        <Card className="p-8">
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Video className="h-4 w-4" />
                Title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Introduction to React Hooks"
                className="text-lg"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Lesson content..."
                rows={15}
                className="font-mono text-sm"
              />
              <p className="mt-1 text-xs text-gray-500">
                Content auto-saves every 30 seconds
              </p>
            </div>

            {/* Video URL */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Video className="h-4 w-4" />
                Video URL
              </label>
              <Input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>

            {/* Duration */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Clock className="h-4 w-4" />
                Duration (minutes)
              </label>
              <Input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                placeholder="e.g., 15"
              />
            </div>

            {/* Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-800">
                <strong>Tip:</strong> Your work is automatically saved as a draft every 30 seconds.
                Click the "Save Lesson" button to publish your changes.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
