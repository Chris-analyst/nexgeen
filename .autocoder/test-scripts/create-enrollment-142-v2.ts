import { db } from './lib/db/drizzle';
import { users, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createFreshUser() {
  const testEmail = `test-142-${Date.now()}@example.com`;
  const testPassword = 'Test123456';
  const programId = 'bf3fd97d-c963-4f8b-93f4-a2d992cfc616'; // FEATURE_142_TEST program

  console.log('=== Creating Fresh User for Feature #142 ===\n');

  // Create user
  const hashedPassword = await bcrypt.hash(testPassword, 10);

  const newUsers = await db
    .insert(users)
    .values({
      email: testEmail,
      password: hashedPassword,
      name: 'Feature 142 Test',
    })
    .returning();

  const user = newUsers[0];
  console.log(`✅ Created user: ${testEmail}`);
  console.log(`   User ID: ${user.id}`);

  // Create enrollment
  const newEnrollments = await db
    .insert(enrollments)
    .values({
      userId: user.id,
      programId: programId,
      status: 'active',
      enrolledAt: new Date(),
    })
    .returning();

  console.log('\n✅ Created enrollment');
  console.log(`   Enrollment ID: ${newEnrollments[0].id}`);

  console.log('\n=== Test Credentials ===');
  console.log(`Email: ${testEmail}`);
  console.log(`Password: ${testPassword}`);

  // Write to file for easy reference
  const fs = require('fs');
  fs.writeFileSync(
    '/tmp/test-142-credentials.txt',
    JSON.stringify({ email: testEmail, password: testPassword, userId: user.id }, null, 2)
  );
  console.log('\n✅ Credentials saved to /tmp/test-142-credentials.txt');

  process.exit(0);
}

createFreshUser().catch(console.error);
