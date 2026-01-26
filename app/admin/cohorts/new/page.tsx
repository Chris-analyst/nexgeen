'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker, DatePickerRange } from '@/components/ui/date-picker';
import { Calendar, Users, BookOpen, CheckCircle } from 'lucide-react';

interface Program {
  id: string;
  title: string;
  type: string;
}

export default function NewCohortPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Form state
  const [programId, setProgramId] = useState('');
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [capacity, setCapacity] = useState('10');

  // Reset form to defaults
  const handleReset = () => {
    setProgramId('');
    setName('');
    setStartDate('');
    setEndDate('');
    setCapacity('10');
    setError('');
  };

  // Load programs (only instructor-led programs can have cohorts)
  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    async function loadPrograms() {
      try {
        const response = await fetch('/api/programs?type=instructor_led', {
          signal: abortController.signal,
        });
        if (response.ok) {
          const data = await response.json();
          setPrograms(data);
        }
      } catch (err) {
        // Feature #240: Ignore aborted requests (user navigated away)
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('Request aborted due to navigation');
          return;
        }
        console.error('Failed to load programs:', err);
      } finally {
        // Feature #240: Only update loading state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPrograms();

    // Feature #240: Cleanup function - abort request if component unmounts
    return () => {
      abortController.abort();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/admin/cohorts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId,
          name,
          startDate,
          endDate,
          capacity: parseInt(capacity),
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        // Redirect to cohorts list after 2 seconds
        setTimeout(() => {
          router.push('/admin/cohorts');
        }, 2000);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to create cohort');
      }
    } catch (err) {
      console.error('Failed to create cohort:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Cohort Created!
            </h2>
            <p className="text-gray-600 mb-4">
              The cohort has been created successfully.
            </p>
            <p className="text-sm text-gray-500">
              Redirecting to cohorts list...
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Create New Cohort</h1>
          <p className="mt-2 text-sm text-gray-600">
            Create a cohort for an instructor-led program
          </p>
        </div>

        {/* Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Program Selection */}
            <div>
              <Label htmlFor="programId" className="flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4" />
                Program *
              </Label>
              <select
                id="programId"
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
              >
                <option value="">Select a program</option>
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.title}
                  </option>
                ))}
              </select>
              {programs.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  No instructor-led programs available. Create one first.
                </p>
              )}
            </div>

            {/* Cohort Name */}
            <div>
              <Label htmlFor="name" className="mb-2">
                Cohort Name *
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Spring 2024, Batch A, Morning Session"
                required
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                A descriptive name for this cohort
              </p>
            </div>

            {/* Start Date */}
            <DatePicker
              id="startDate"
              label="Start Date *"
              value={startDate}
              onChange={setStartDate}
              required
            />

            {/* End Date */}
            <DatePickerRange
              id="endDate"
              label="End Date *"
              value={endDate}
              onChange={setEndDate}
              startDate={startDate}
              required
            />

            {/* Capacity */}
            <div>
              <Label htmlFor="capacity" className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4" />
                Capacity *
              </Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                max="100"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum number of students
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                disabled={saving}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/admin/cohorts')}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || programs.length === 0}
                className="min-w-[120px]"
              >
                {saving ? 'Creating...' : 'Create Cohort'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Back Link */}
        <div className="mt-6">
          <button
            onClick={() => router.push('/admin/cohorts')}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← Back to Cohorts
          </button>
        </div>
      </div>
    </div>
  );
}
