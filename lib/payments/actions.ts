'use server';

import { redirect } from 'next/navigation';
import { createProgramCheckoutSession } from './stripe';
import { getUser } from '@/lib/db/queries';

/**
 * Initiate checkout for a program purchase
 * @param formData - Contains programId and priceId
 * @returns Promise that redirects to Stripe or error page
 */
export const checkoutAction = async (formData: FormData): Promise<never> => {
  const programId = formData.get('programId') as string;
  const priceId = formData.get('priceId') as string;

  if (!programId || !priceId) {
    console.error('Missing programId or priceId');
    redirect('/programs?error=missing_parameters');
  }

  try {
    const user = await getUser();
    if (!user) {
      redirect('/sign-in?redirect=' + encodeURIComponent('/programs'));
    }

    const checkoutUrl = await createProgramCheckoutSession({
      programId,
      priceId,
    });

    if (checkoutUrl) {
      redirect(checkoutUrl);
    } else {
      redirect('/programs?error=checkout_failed');
    }
  } catch (error) {
    // Don't catch NEXT_REDIRECT errors - they're part of Next.js's redirect mechanism
    if (error instanceof Error && error.message === 'NEXT_REDIRECT') {
      throw error;
    }
    console.error('Checkout error:', error);
    redirect('/programs?error=' + encodeURIComponent(error instanceof Error ? error.message : 'Unknown error'));
  }
};

/**
 * Customer portal for managing subscriptions (not used for one-time program purchases)
 * Kept for future compatibility if subscription-based programs are added
 */
export const customerPortalAction = async () => {
  redirect('/dashboard?info=customer_portal_not_available');
};
