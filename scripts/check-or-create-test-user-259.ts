import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkOrCreateTestUser() {
  const testEmail = 'feature-259-test@example.com';

  // Check if user exists
  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, testEmail)
  });

  if (existingUser) {
    console.log('✅ Test user exists:', {
      id: existingUser.id,
      email: existingUser.email,
      name: existingUser.name,
      role: existingUser.role
    });
    return existingUser;
  }

  console.log('⚠️  Test user not found. You need to:');
  console.log('1. Register a new user at: http://localhost:3000/sign-up');
  console.log('2. Use email:', testEmail);
  console.log('3. Then navigate to: http://localhost:3000/profile/edit');
  console.log('4. Upload the test PDF from: test-uploads/test-resume-4mb.pdf');
  return null;
}

checkOrCreateTestUser().catch(console.error);
