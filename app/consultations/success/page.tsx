import { redirect } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

interface SuccessPageProps {
  searchParams: { session_id?: string };
}

export default function ConsultationSuccessPage({ searchParams }: SuccessPageProps) {
  const sessionId = searchParams.session_id;

  if (!sessionId) {
    redirect('/consultations');
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h1>
          <p className="text-gray-600 mb-6">
            Your consultation booking has been confirmed.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
            <p className="text-sm text-blue-800">
              <strong>What happens next:</strong>
            </p>
            <ul className="text-sm text-blue-800 mt-2 text-left list-disc list-inside">
              <li>Admin will review your booking request</li>
              <li>You'll receive a confirmation email with the exact time</li>
              <li>A calendar invitation will be sent to your email</li>
            </ul>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Session ID: {sessionId}
          </p>
          <a
            href="/dashboard"
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Go to Dashboard
          </a>
        </Card>
      </div>
    </div>
  );
}
