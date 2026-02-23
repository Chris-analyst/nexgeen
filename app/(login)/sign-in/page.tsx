'use client';

import Link from 'next/link';
import { useActionState, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleIcon, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { signIn } from '../actions';
import { ActionState } from '@/lib/auth/middleware';
import { isValidRedirectUrl } from '@/lib/security/url-validation';

function SignInForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const returnTo = searchParams.get('returnTo');
  const priceId = searchParams.get('priceId');
  const inviteId = searchParams.get('inviteId');
  const errorParam = searchParams.get('error');
  const messageParam = searchParams.get('message');

  // Sanitize redirect parameters to prevent open redirect attacks
  const safeRedirect = isValidRedirectUrl(redirect);
  const safeReturnTo = isValidRedirectUrl(returnTo);

  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    signIn,
    { error: '' }
  );

  // Add immediate submit state to prevent double-clicks
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // Prevent double-click by checking if already submitting
    if (isSubmitting) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    setIsSubmitting(true);

    // Clear any existing timeout
    if (submitTimeoutRef.current) {
      clearTimeout(submitTimeoutRef.current);
    }

    // Set a safety timeout to reset isSubmitting if something goes wrong
    submitTimeoutRef.current = setTimeout(() => {
      setIsSubmitting(false);
    }, 5000);
  };

  // Reset isSubmitting when pending changes
  if (!pending && isSubmitting) {
    if (submitTimeoutRef.current) {
      clearTimeout(submitTimeoutRef.current);
      submitTimeoutRef.current = null;
    }
    // Don't immediately reset - wait a bit to prevent rapid resubmission
    setTimeout(() => setIsSubmitting(false), 500);
  }

  return (
    <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <CircleIcon className="h-12 w-12 text-[#001A33]" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Welcome back to NexGeen
        </p>

        {/* Display session expired message */}
        {errorParam === 'session_expired' && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Session Expired
                </h3>
                <div className="mt-1 text-sm text-yellow-700">
                  Your session has expired due to inactivity. Please sign in again to continue.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Feature #28: Display session invalidated message (concurrent login) */}
        {errorParam === 'session_invalidated' && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Session Invalidated
                </h3>
                <div className="mt-1 text-sm text-blue-700">
                  {messageParam || 'You have been logged in from another device. Please sign in again to continue.'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <form className="space-y-6" action={formAction} onSubmit={handleFormSubmit}>
          <input type="hidden" name="redirect" value={safeRedirect || ''} />
          <input type="hidden" name="returnTo" value={safeReturnTo || ''} />
          <input type="hidden" name="priceId" value={priceId || ''} />
          <input type="hidden" name="inviteId" value={inviteId || ''} />

          <div>
            <Label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email
            </Label>
            <div className="mt-1">
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={state.email}
                required
                maxLength={255}
                aria-invalid={!!state.fieldErrors?.email}
                className="appearance-none rounded-full relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-[#00E5FF] focus:border-[#00E5FF] focus:z-10 sm:text-sm min-h-[44px]"
                placeholder="Enter your email"
              />
              {state.fieldErrors?.email && (
                <div className="mt-1 text-red-500 text-xs font-bold" role="alert" aria-live="assertive" aria-atomic="true">
                  {state.fieldErrors.email}
                </div>
              )}
            </div>
          </div>

          <div>
            <Label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </Label>
            <div className="mt-1">
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                defaultValue={state.password}
                required
                minLength={8}
                maxLength={100}
                aria-invalid={!!state.fieldErrors?.password}
                className="appearance-none rounded-full relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-[#00E5FF] focus:border-[#00E5FF] focus:z-10 sm:text-sm min-h-[44px]"
                placeholder="Enter your password"
              />
              {state.fieldErrors?.password && (
                <div className="mt-1 text-red-500 text-xs font-bold" role="alert" aria-live="assertive" aria-atomic="true">
                  {state.fieldErrors.password}
                </div>
              )}
            </div>
            <div className="mt-2 text-right">
              <Link
                href="/auth/reset-password"
                className="inline-block text-sm font-medium text-[#001A33] hover:text-[#00E5FF] py-3 px-2 min-h-[44px] leading-tight"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {state?.error && (
            <div className="text-red-500 text-sm font-bold" role="alert" aria-live="assertive" aria-atomic="true">
              {state.error}
            </div>
          )}

          {state?.success && (
            <div className="text-green-500 text-sm" role="status" aria-live="polite">
              {state.success}
            </div>
          )}

          <div>
            <Button
              type="submit"
              className="w-full flex justify-center items-center min-h-[44px] py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-[#001A33] hover:bg-[#003366] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00E5FF]"
              disabled={pending || isSubmitting}
            >
              {pending || isSubmitting ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Loading...
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          </div>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">
                New to our platform?
              </span>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href={`/sign-up${
                safeRedirect ? `?redirect=${encodeURIComponent(safeRedirect)}` : ''
              }${safeReturnTo ? `&returnTo=${encodeURIComponent(safeReturnTo)}` : ''}${
                priceId ? `&priceId=${priceId}` : ''
              }`}
              className="w-full flex justify-center items-center min-h-[44px] py-3 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00E5FF]"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// Wrap with Suspense to handle useSearchParams
export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-[#001A33]" />
      </div>
    }>
      <SignInForm />
    </Suspense>
  );
}
