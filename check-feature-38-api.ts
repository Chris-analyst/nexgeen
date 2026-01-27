import { verifyToken, signToken } from './lib/auth/session';

async function testFeature38() {
  // Create an admin token
  const adminPayload = {
    user: {
      id: '3544922a-9ca3-4405-8477-d9a7596fe6e3',
      email: 'admin-test-feature-38@example.com',
      role: 'admin',
    }
  };

  const token = await signToken(adminPayload);

  console.log('Admin Token:', token);
  console.log('\nUse this token in Authorization header:');
  console.log(`Authorization: Bearer ${token}`);
  console.log('\nOr set it as a cookie named "session"');
  console.log(`session=${token}`);
}

testFeature38().catch(console.error);
