'use server';

import { redirect } from 'next/navigation';
import { createCheckoutSession, createCustomerPortalSession } from './stripe';

// Team-based payment actions removed for NexGeen training platform
// TODO: Implement program-based payment actions

export const checkoutAction = async (formData: FormData) => {
  const priceId = formData.get('priceId') as string;
  try {
    await createCheckoutSession({ team: null, priceId });
  } catch (error) {
    console.error('Checkout not implemented:', error);
    redirect('/programs');
  }
};

export const customerPortalAction = async () => {
  try {
    const portalSession = await createCustomerPortalSession(null);
    redirect(portalSession.url);
  } catch (error) {
    console.error('Customer portal not implemented:', error);
    redirect('/dashboard');
  }
};
