import { createProgramCheckoutSession } from './lib/payments/stripe';
import { getUser } from './lib/db/queries';

async function debugCheckout() {
  console.log('=== Debugging Checkout Session Creation ===\n');

  try {
    const user = await getUser();
    console.log('1. User authenticated:', user ? 'YES' : 'NO');
    if (!user) {
      console.log('ERROR: User not authenticated');
      return;
    }
    console.log('   User ID:', user.id);
    console.log('   User Email:', user.email);

    console.log('\n2. Creating Stripe checkout session...');
    console.log('   Program ID: 1');
    console.log('   Price ID: price_1StViuPJEvpHpmA9bbqrkrJ3');

    const checkoutUrl = await createProgramCheckoutSession({
      programId: '1',
      priceId: 'price_1StViuPJEvpHpmA9bbqrkrJ3'
    });

    console.log('\n3. Checkout session created successfully!');
    console.log('   Checkout URL:', checkoutUrl);

    if (checkoutUrl) {
      console.log('\n✅ SUCCESS: Redirect would work correctly');
    } else {
      console.log('\n❌ FAIL: Checkout URL is null/undefined');
    }
  } catch (error) {
    console.error('\n❌ ERROR:', error);
    if (error instanceof Error) {
      console.error('   Message:', error.message);
      console.error('   Stack:', error.stack);
    }
  }
}

debugCheckout();
