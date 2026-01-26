import { hashApiKey } from '../lib/auth/webhook-keys';

const rawKey = 'whk_8e57f48fc0762e8ff6fc0294c7efe3639b956dae6c20c41a8627cfaf098999fb';

async function main() {
  const hashedKey = await hashApiKey(rawKey);
  console.log('Raw API Key:');
  console.log(rawKey);
  console.log('');
  console.log('Hashed API Key (add to .env):');
  console.log(hashedKey);
}

main().catch(console.error);
