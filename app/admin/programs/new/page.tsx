'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

export default function NewProgramPage() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  // Form state with sensible defaults
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [selfPacedPrice, setSelfPacedPrice] = useState('0'); // ✅ Default: 0
  const [instructorLedPrice, setInstructorLedPrice] = useState('0'); // ✅ Default: 0
  const [type, setType] = useState<'self_paced' | 'instructor_led' | 'both'>('self_paced'); // ✅ Default: self_paced
  const [isPublished, setIsPublished] = useState(false); // ✅ Default: false
  const [isFeatured, setIsFeatured] = useState(false);

  // Reset form to defaults
  const handleReset = () => {
    setTitle('');
    setDescription('');
    setThumbnailUrl('');
    setThumbnailFile(null);
    setSelfPacedPrice('0');
    setInstructorLedPrice('0');
    setType('self_paced');
    setIsPublished(false);
    setIsFeatured(false);
    setError('');
  };

  // Handle thumbnail file upload
  const handleThumbnailUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPEG, PNG, GIF, and WebP images are allowed');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setUploadingThumbnail(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('thumbnail', file);

      const response = await fetch('/api/admin/programs/upload-thumbnail', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setThumbnailUrl(data.url);
        setThumbnailFile(file);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to upload thumbnail');
      }
    } catch (error) {
      console.error('Failed to upload thumbnail:', error);
      setError('Failed to upload thumbnail. Please try again.');
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');

    // Client-side validation for prices
    const selfPaced = parseFloat(selfPacedPrice);
    const instructorLed = parseFloat(instructorLedPrice);

    if (isNaN(selfPaced) || selfPaced < 0 || selfPaced > 999999.99) {
      setError('Self-paced price must be between $0 and $999,999.99');
      setCreating(false);
      return;
    }

    if (isNaN(instructorLed) || instructorLed < 0 || instructorLed > 999999.99) {
      setError('Instructor-led price must be between $0 and $999,999.99');
      setCreating(false);
      return;
    }

    try {
      const response = await fetch('/api/programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          thumbnailUrl: thumbnailUrl || null,
          selfPacedPrice,
          instructorLedPrice,
          type,
          isPublished,
          isFeatured,
        })
      });

      if (response.ok) {
        const newProgram = await response.json();
        router.push(`/admin/programs/${newProgram.id}/edit`);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to create program');
      }
    } catch (error) {
      console.error('Failed to create program:', error);
      setError('Failed to create program. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Create New Program</h1>
          <p className="mt-2 text-sm text-gray-600">
            Add a new training program to the platform
          </p>
        </div>

        {/* Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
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
                required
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
                required
                className="w-full"
              />
            </div>

            {/* Thumbnail Upload */}
            <div>
              <label htmlFor="thumbnailFile" className="block text-sm font-medium text-gray-700 mb-2">
                Thumbnail Image
              </label>
              <div className="space-y-3">
                {/* File Upload */}
                <div className="flex items-center gap-3">
                  <input
                    id="thumbnailFile"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleThumbnailUpload(file);
                    }}
                    disabled={uploadingThumbnail}
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-md file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100
                      disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  {uploadingThumbnail && (
                    <span className="text-sm text-gray-600">Uploading...</span>
                  )}
                </div>

                {/* OR URL Input */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">OR enter URL</span>
                  </div>
                </div>

                {/* URL Input */}
                <Input
                  id="thumbnailUrl"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full"
                />

                {/* Preview */}
                {thumbnailUrl && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 mb-2">Preview:</p>
                    <img
                      src={thumbnailUrl}
                      alt="Thumbnail preview"
                      className="h-40 w-auto object-cover rounded-md border border-gray-300"
                    />
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Upload an image or enter a URL. Allowed formats: JPEG, PNG, GIF, WebP. Max size: 5MB.
              </p>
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
                <p className="mt-1 text-xs text-gray-500">Default: $0.00</p>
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
                <p className="mt-1 text-xs text-gray-500">Default: $0.00</p>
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
                required
              >
                <option value="self_paced">Self-Paced</option>
                <option value="instructor_led">Instructor-Led</option>
                <option value="both">Both</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Default: Self-Paced</p>
            </div>

            {/* Publish Status */}
            <div className="flex items-center gap-6">
              <Checkbox
                id="isPublished"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                label="Publish immediately"
              />

              <Checkbox
                id="isFeatured"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                label="Featured program"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">Default: Draft (not published)</p>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                disabled={creating}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/admin/programs')}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={creating}
                className="min-w-[100px]"
              >
                {creating ? 'Creating...' : 'Create Program'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
