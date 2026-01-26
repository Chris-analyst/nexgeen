import { hashPassword } from './lib/auth/session';

async function generateHash() {
  const hash = await hashPassword('password123');
  console.log('Password hash for "password123":');
  console.log(hash);
  process.exit(0);
}

generateHash().catch(console.error);
