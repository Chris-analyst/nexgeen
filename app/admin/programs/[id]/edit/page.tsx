'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { useUnsavedChanges } from '@/lib/hooks/useUnsavedChanges';

interface Program {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  selfPacedPrice: string;
  instructorLedPrice: string;
  type: 'self_paced' | 'instructor_led' | 'both';
  isPublished: boolean;
  isFeatured: boolean;
}

export default function EditProgramPage() {
  const router = useRouter();
  const params = useParams();
  const programId = params.id as string;

  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [selfPacedPrice, setSelfPacedPrice] = useState('0');
  const [instructorLedPrice, setInstructorLedPrice] = useState('0');
  const [type, setType] = useState<'self_paced' | 'instructor_led' | 'both'>('self_paced');

  // Store original values to detect unsaved changes
  const originalValues = useRef<Program | null>(null);

  // Check for unsaved changes
  const hasUnsavedChanges = program ? (
    title !== program.title ||
    description !== program.description ||
    thumbnailUrl !== (program.thumbnailUrl || '') ||
    selfPacedPrice !== program.selfPacedPrice ||
    instructorLedPrice !== program.instructorLedPrice ||
    type !== program.type
  ) : false;

  // Use the unsaved changes hook
  const { blockNavigation } = useUnsavedChanges({
    hasUnsavedChanges,
    message: 'You have unsaved changes to this program. Are you sure you want to leave? Your changes will be lost.'
  });

  // Load program data
  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    async function loadProgram() {
      try {
        const response = await fetch(`/api/programs/${programId}`, {
          signal: abortController.signal,
        });
        if (response.ok) {
          const data = await response.json();
          setProgram(data);
          originalValues.current = data;

          // Set form values
          setTitle(data.title);
          setDescription(data.description);
          setThumbnailUrl(data.thumbnailUrl || '');
          setSelfPacedPrice(data.selfPacedPrice);
          setInstructorLedPrice(data.instructorLedPrice);
          setType(data.type);
        }
      } catch (error) {
        // Feature #240: Ignore aborted requests (user navigated away)
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted due to navigation');
          return;
        }
        console.error('Failed to load program:', error);
      } finally {
        // Feature #240: Only update loading state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProgram();

    // Feature #240: Cleanup function - abort request if component unmounts or programId changes
    return () => {
      abortController.abort();
    };
  }, [programId]);

  const handleSave = async () => {
    setSaving(true);
    setError('');

    // Client-side validation for prices
    const selfPaced = parseFloat(selfPacedPrice);
    const instructorLed = parseFloat(instructorLedPrice);

    if (isNaN(selfPaced) || selfPaced < 0 || selfPaced > 999999.99) {
      setError('Self-paced price must be between $0 and $999,999.99');
      setSaving(false);
      return;
    }

    if (isNaN(instructorLed) || instructorLed < 0 || instructorLed > 999999.99) {
      setError('Instructor-led price must be between $0 and $999,999.99');
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(`/api/programs/${programId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          thumbnailUrl: thumbnailUrl || null,
          selfPacedPrice,
          instructorLedPrice,
          type
        })
      });

      if (response.ok) {
        const updated = await response.json();
        setProgram(updated);
        originalValues.current = updated;

        // Navigate to programs list after successful save
        router.push('/admin/programs');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to save program');
        setSaving(false);
      }
    } catch (error) {
      console.error('Failed to save program:', error);
      setError('Failed to save program. Please try again.');
      setSaving(false);
    }
  };

  const handleCancel = () => {
    blockNavigation(() => {
      router.push('/admin/programs');
    });
  };

  // Intercept navigation clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a');

      if (link && hasUnsavedChanges) {
        const href = link.getAttribute('href');
        // Only intercept internal navigation links
        if (href && (href.startsWith('/') || href.startsWith('.'))) {
          e.preventDefault();
          blockNavigation(() => {
            router.push(href);
          });
        }
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [hasUnsavedChanges, blockNavigation, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading program...</p>
        </div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Program not found</p>
          <Button onClick={() => router.push('/admin/programs')}>
            Back to Programs
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Edit Program</h1>
          <p className="mt-2 text-sm text-gray-600">
            Make changes to the program details. Unsaved changes will be lost if you navigate away.
          </p>
        </div>

        {/* Form */}
        <Card className="p-6">
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter program title"
                className="w-full"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter program description"
                rows={5}
                className="w-full"
              />
            </div>

            {/* Thumbnail URL */}
            <div>
              <label htmlFor="thumbnailUrl" className="block text-sm font-medium text-gray-700 mb-2">
                Thumbnail URL
              </label>
              <Input
                id="thumbnailUrl"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full"
              />
              {/* Thumbnail Preview */}
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Preview:</p>
                <div className="w-full h-48 bg-gradient-to-br from-[#001A33] to-[#00E5FF] rounded-lg overflow-hidden flex items-center justify-center">
                  {thumbnailUrl ? (
                    <Image
                      src={thumbnailUrl}
                      alt="Thumbnail preview"
                      width={800}
                      height={450}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 800px"
                    />
                  ) : (
                    <div className="text-center">
                      <svg className="w-16 h-16 text-white opacity-50 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-white text-sm mt-2 opacity-75">No thumbnail set</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Prices */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="selfPacedPrice" className="block text-sm font-medium text-gray-700 mb-2">
                  Self-Paced Price ($)
                </label>
                <Input
                  id="selfPacedPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  max="999999.99"
                  value={selfPacedPrice}
                  onChange={(e) => setSelfPacedPrice(e.target.value)}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="instructorLedPrice" className="block text-sm font-medium text-gray-700 mb-2">
                  Instructor-Led Price ($)
                </label>
                <Input
                  id="instructorLedPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  max="999999.99"
                  value={instructorLedPrice}
                  onChange={(e) => setInstructorLedPrice(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Type */}
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                Program Type *
              </label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
              >
                <option value="self_paced">Self-Paced</option>
                <option value="instructor_led">Instructor-Led</option>
                <option value="both">Both</option>
              </select>
            </div>

            {/* Unsaved Changes Warning */}
            {hasUnsavedChanges && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Unsaved Changes
                    </h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>You have unsaved changes. Save your changes before leaving or they will be lost.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !hasUnsavedChanges}
                className="min-w-[100px]"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Curriculum Builder Section */}
        <Card className="p-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Curriculum Builder</h3>
              <p className="text-sm text-gray-600">Add courses and lessons to this program</p>
            </div>
            <Button onClick={() => router.push(`/admin/programs/${programId}/curriculum/builder`)}>
              Build Curriculum
            </Button>
          </div>
        </Card>

        {/* Navigation Links for Testing */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Test Navigation (Feature #135)</h3>
          <p className="text-xs text-blue-700 mb-3">Click these links to test unsaved changes warning:</p>
          <div className="flex flex-wrap gap-2">
            <a href="/admin/programs" className="text-sm text-[#00E5FF] underline hover:text-blue-800">
              Programs List
            </a>
            <a href="/dashboard" className="text-sm text-[#00E5FF] underline hover:text-blue-800">
              Dashboard
            </a>
            <a href="/programs" className="text-sm text-[#00E5FF] underline hover:text-blue-800">
              Public Programs
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
