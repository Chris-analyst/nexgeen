import { randomBytes } from 'crypto';

const apiKey = 'whk_' + randomBytes(32).toString('hex');
console.log('Generated Webhook API Key:');
console.log(apiKey);
console.log('');
console.log('Add this to your .env file as STRIPE_WEBHOOK_API_KEY');
console.log('Then hash it using lib/auth/webhook-keys.ts hashApiKey function');
