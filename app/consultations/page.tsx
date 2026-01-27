'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import { Calendar, Clock, User, CheckCircle } from 'lucide-react';

export default function BookConsultationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [topic, setTopic] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [duration, setDuration] = useState('30');
  const [notes, setNotes] = useState('');

  // Reset form to defaults
  const handleReset = () => {
    setTopic('');
    setPreferredDate('');
    setPreferredTime('');
    setDuration('30');
    setNotes('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create Stripe checkout session
      const response = await fetch('/api/consultations/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          preferredDate,
          preferredTime,
          durationMinutes: parseInt(duration),
          notes: notes || null,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Redirect to Stripe checkout
        window.location.href = data.checkoutUrl;
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to create checkout session');
      }
    } catch (err) {
      console.error('Failed to create checkout:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Consultation Booked!
            </h2>
            <p className="text-gray-600 mb-4">
              Your consultation request has been submitted. We'll confirm the time shortly.
            </p>
            <p className="text-sm text-gray-500">
              Redirecting to dashboard...
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Book a Consultation
          </h1>
          <p className="text-gray-600">
            Schedule a 1-on-1 mentoring session with our instructors
          </p>
        </div>

        {/* Form */}
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Topic */}
            <div>
              <Label htmlFor="topic" className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4" />
                Topic *
              </Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="What would you like to discuss?"
                required
                className="w-full"
              />
            </div>

            {/* Preferred Date */}
            <DatePicker
              id="preferredDate"
              label="Preferred Date *"
              value={preferredDate}
              onChange={setPreferredDate}
              required
            />

            {/* Preferred Time */}
            <div>
              <Label htmlFor="preferredTime" className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4" />
                Preferred Time *
              </Label>
              <select
                id="preferredTime"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
              >
                <option value="">Select a time slot</option>
                <option value="09:00">9:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="13:00">1:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="16:00">4:00 PM</option>
                <option value="17:00">5:00 PM</option>
              </select>
            </div>

            {/* Duration */}
            <div>
              <Label htmlFor="duration" className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4" />
                Duration *
              </Label>
              <select
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
              >
                <option value="30">30 minutes</option>
                <option value="60">60 minutes</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes" className="mb-2">
                Additional Notes
              </Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any specific topics or questions you'd like to cover..."
                rows={4}
                className="w-full"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Payment Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-800">
                <strong>Payment Required:</strong> Consultation booking requires payment via Stripe.
              </p>
              <p className="text-sm text-blue-800 mt-2">
                <strong>Pricing:</strong>
              </p>
              <ul className="text-sm text-blue-800 mt-1 list-disc list-inside">
                <li>30 minutes: ${duration === '30' ? '50.00' : '50.00'}</li>
                <li>60 minutes: ${duration === '60' ? '90.00' : '90.00'}</li>
              </ul>
              <p className="text-sm text-blue-800 mt-2">
                You'll be redirected to Stripe secure payment after submitting this form.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                disabled={loading}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="min-w-[120px]"
              >
                {loading ? 'Submitting...' : 'Continue to Payment'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Back Link */}
        <div className="mt-6">
          <button
            onClick={() => router.back()}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}
