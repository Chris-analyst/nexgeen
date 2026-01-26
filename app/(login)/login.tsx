'use client';

import Link from 'next/link';
import { useActionState, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleIcon, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { signIn, signUp } from './actions';
import { ActionState } from '@/lib/auth/middleware';
import { isValidRedirectUrl } from '@/lib/security/url-validation';

function LoginContent({ mode = 'signin' }: { mode?: 'signin' | 'signup' }) {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const returnTo = searchParams.get('returnTo');
  const priceId = searchParams.get('priceId');
  const inviteId = searchParams.get('inviteId');
  const errorParam = searchParams.get('error');

  // Sanitize redirect parameters to prevent open redirect attacks
  const safeRedirect = isValidRedirectUrl(redirect);
  const safeReturnTo = isValidRedirectUrl(returnTo);

  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === 'signin' ? signIn : signUp,
    { error: '' }
  );

  // Add immediate submit state to prevent double-clicks
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Add client-side email validation with inline feedback
  const [emailError, setEmailError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Generate unique IDs for error messages for accessibility
  const nameErrorId = 'name-error';
  const emailErrorId = 'email-error';
  const passwordErrorId = 'password-error';
  const generalErrorId = 'general-error';

  const validateEmail = (email: string): boolean => {
    // Basic email validation regex (same pattern as Zod uses)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;

    // Clear error when user types
    if (emailError) {
      setEmailError('');
    }

    // Validate email and update validity state
    if (email === '') {
      setEmailValid(false);
    } else if (validateEmail(email)) {
      setEmailValid(true);
      setEmailError('');
    } else {
      setEmailValid(false);
    }
  };

  const handleEmailBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setEmailTouched(true);

    // Show "Email required" if empty on blur
    if (email === '') {
      setEmailError('Email required');
      setEmailValid(false);
    }
    // Show "Invalid email" if not valid format
    else if (!validateEmail(email)) {
      setEmailError('Invalid email format');
      setEmailValid(false);
    }
    // Valid email
    else {
      setEmailValid(true);
      setEmailError('');
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // Prevent double-click by checking if already submitting
    if (isSubmitting) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // Validate email before submission
    const emailInput = emailInputRef.current;
    if (emailInput && mode === 'signup') {
      const email = emailInput.value;

      // Mark as touched on submit attempt
      setEmailTouched(true);

      // Check if email is empty
      if (!email) {
        e.preventDefault();
        e.stopPropagation();
        setEmailError('Email required');
        return;
      }

      // Check if email is invalid
      if (!validateEmail(email)) {
        e.preventDefault();
        e.stopPropagation();
        setEmailError('Invalid email format');
        return;
      }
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
          {mode === 'signin'
            ? 'Sign in to your account'
            : 'Create your account'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {mode === 'signin'
            ? 'Welcome back to NexGeen'
            : 'Start your tech career journey'}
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
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <form className="space-y-6" action={formAction} onSubmit={handleFormSubmit}>
          <input type="hidden" name="redirect" value={safeRedirect || ''} />
          <input type="hidden" name="returnTo" value={safeReturnTo || ''} />
          <input type="hidden" name="priceId" value={priceId || ''} />
          <input type="hidden" name="inviteId" value={inviteId || ''} />
          {mode === 'signup' && (
            <div>
              <Label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Name
              </Label>
              <div className="mt-1">
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  defaultValue={state.name}
                  maxLength={100}
                  aria-invalid={!!state.fieldErrors?.name}
                  aria-describedby={state.fieldErrors?.name ? nameErrorId : undefined}
                  className="appearance-none rounded-full relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-[#00E5FF] focus:border-[#00E5FF] focus:z-10 sm:text-sm min-h-[44px]"
                  placeholder="Enter your name"
                />
                {state.fieldErrors?.name && (
                  <div id={nameErrorId} className="mt-1 text-red-500 text-xs font-bold" role="alert" aria-live="assertive" aria-atomic="true">
                    {state.fieldErrors.name}
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <Label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email
            </Label>
            <div className="mt-1 relative">
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={state.email}
                required
                maxLength={255}
                ref={mode === 'signup' ? emailInputRef : undefined}
                onChange={mode === 'signup' ? handleEmailChange : undefined}
                onBlur={mode === 'signup' ? handleEmailBlur : undefined}
                aria-invalid={!!(state.fieldErrors?.email || emailError)}
                aria-describedby={((state.fieldErrors?.email || emailError) ? emailErrorId : undefined) || (mode === 'signup' && emailTouched && emailValid && !emailError && !state.fieldErrors?.email ? 'email-success' : undefined)}
                className={`appearance-none rounded-full relative block w-full px-3 py-2 pr-10 border placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-[#00E5FF] focus:z-10 sm:text-sm min-h-[44px]${
                  emailTouched && emailError
                    ? ' border-red-500 focus:border-red-500'
                    : emailTouched && emailValid
                    ? ' border-green-500 focus:border-green-500'
                    : ' border-gray-300 focus:border-[#00E5FF]'
                }`}
                placeholder="Enter your email"
              />
              {/* Show validation icon */}
              {mode === 'signup' && emailTouched && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  {emailValid ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" aria-hidden="true" />
                  ) : emailError ? (
                    <AlertCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
                  ) : null}
                </div>
              )}
              {/* Show field-specific error from server validation OR client-side validation */}
              {(state.fieldErrors?.email || emailError) && (
                <div id={emailErrorId} className="mt-1 text-red-500 text-xs font-bold flex items-center gap-1" role="alert" aria-live="assertive" aria-atomic="true">
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                  <span>{state.fieldErrors?.email || emailError}</span>
                </div>
              )}
              {/* Show success message when email is valid */}
              {mode === 'signup' && emailTouched && emailValid && !emailError && !state.fieldErrors?.email && (
                <div id="email-success" className="mt-1 text-green-600 text-xs font-medium flex items-center gap-1" role="status" aria-live="polite">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>Valid email format</span>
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
                autoComplete={
                  mode === 'signin' ? 'current-password' : 'new-password'
                }
                defaultValue={state.password}
                required
                minLength={8}
                maxLength={100}
                aria-invalid={!!state.fieldErrors?.password}
                aria-describedby={state.fieldErrors?.password ? passwordErrorId : (mode === 'signup' ? 'password-requirement' : undefined)}
                className="appearance-none rounded-full relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-[#00E5FF] focus:border-[#00E5FF] focus:z-10 sm:text-sm min-h-[44px]"
                placeholder={mode === 'signup' ? 'Password (min. 8 characters)' : 'Enter your password'}
              />
              {state.fieldErrors?.password && (
                <div id={passwordErrorId} className="mt-1 text-red-500 text-xs font-bold" role="alert" aria-live="assertive" aria-atomic="true">
                  {state.fieldErrors.password}
                </div>
              )}
            </div>
          </div>

          {state?.error && (
            <div id={generalErrorId} className="text-red-500 text-sm font-bold" role="alert" aria-live="assertive" aria-atomic="true">
              {state.error}
            </div>
          )}

          {state?.success && (
            <div className="text-green-500 text-sm" role="status" aria-live="polite">
              {state.success}
            </div>
          )}

          {mode === 'signup' && !state?.error && (
            <div id="password-requirement" className="text-gray-500 text-xs">
              Password must be at least 8 characters long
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
              ) : mode === 'signin' ? (
                'Sign in'
              ) : (
                'Sign up'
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
                {mode === 'signin'
                  ? 'New to our platform?'
                  : 'Already have an account?'}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href={`${mode === 'signin' ? '/sign-up' : '/sign-in'}${
                safeRedirect ? `?redirect=${encodeURIComponent(safeRedirect)}` : ''
              }${safeReturnTo ? `&returnTo=${encodeURIComponent(safeReturnTo)}` : ''}${
                priceId ? `&priceId=${priceId}` : ''
              }`}
              className="w-full flex justify-center items-center min-h-[44px] py-3 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00E5FF]"
            >
              {mode === 'signin'
                ? 'Create an account'
                : 'Sign in to existing account'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Login({ mode = 'signin' }: { mode?: 'signin' | 'signup' }) {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <LoginContent mode={mode} />
    </Suspense>
  );
}
