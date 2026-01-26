'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TestToastPage() {
  const { showSuccess, showError, ToastContainer } = useToast();
  const [successCount, setSuccessCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  const handleSuccessClick = () => {
    const count = successCount + 1;
    setSuccessCount(count);
    showSuccess(`Success message #${count} - Operation completed successfully!`);
  };

  const handleErrorClick = () => {
    const count = errorCount + 1;
    setErrorCount(count);
    showError(`Error message #${count} - Something went wrong!`);
  };

  const handleMultipleToasts = () => {
    showSuccess('First success message');
    setTimeout(() => showError('Then an error occurred'), 500);
    setTimeout(() => showSuccess('Another success'), 1000);
  };

  return (
    <>
      <ToastContainer />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Toast Notification Test</CardTitle>
              <p className="text-gray-600 dark:text-gray-400">
                Test success and error message styling
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Success Message Test */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Success Message</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click to trigger a success toast with green styling and checkmark icon
                </p>
                <Button
                  onClick={handleSuccessClick}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Show Success Message ({successCount})
                </Button>
              </div>

              {/* Error Message Test */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Error Message</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click to trigger an error toast with red styling and alert icon
                </p>
                <Button
                  onClick={handleErrorClick}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Show Error Message ({errorCount})
                </Button>
              </div>

              {/* Multiple Toasts Test */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Multiple Toasts</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click to trigger multiple toasts in sequence
                </p>
                <Button
                  onClick={handleMultipleToasts}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Show Multiple Toasts
                </Button>
              </div>

              {/* Verification Checklist */}
              <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <h4 className="font-semibold mb-3">Verification Checklist:</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Success message has green left border</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Success message has checkmark icon (CheckCircle2)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Success icon has green background (bg-green-50)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500">✓</span>
                    <span>Error message has red left border</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500">✓</span>
                    <span>Error message has alert icon (AlertCircle)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500">✓</span>
                    <span>Error icon has red background (bg-red-50)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">✓</span>
                    <span>Both have smooth slide-in animation (translate-x)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">✓</span>
                    <span>Both have smooth fade-out animation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">✓</span>
                    <span>Auto-dismiss after 5 seconds</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">✓</span>
                    <span>Close button works on both</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
