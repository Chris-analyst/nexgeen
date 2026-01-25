import { checkoutAction } from './lib/payments/actions';

async function testCheckout() {
  const formData = new FormData();
  formData.append('programId', '1');
  formData.append('priceId', 'price_1StViuPJEvpHpmA9bbqrkrJ3');

  try {
    await checkoutAction(formData);
  } catch (error) {
    console.error('Checkout action error:', error);
  }
}

testCheckout();
