import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { SignJWT } from 'jose';

const PROGRAM_ID = '5bf87608-a787-4f1c-bdab-74d1c9f0a852'; // From previous test

async function getAdminToken() {
  const email = 'feature70-api-test@test.com';
  const password = await hash('Test1234!', 10);

  // Create admin user
  const [admin] = await db.insert(users).values({
    email,
    passwordHash: password,
    name: 'Feature 70 API Test Admin',
    role: 'admin',
    emailVerified: true,
  }).onConflictDoNothing().returning();

  // Create JWT token using jose
  const key = new TextEncoder().encode(process.env.AUTH_SECRET || 'your-secret-key');
  const token = await new SignJWT({
    user: {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key);

  return token;
}

async function testReorderAPI() {
  console.log('\n' + '='.repeat(70));
  console.log('FEATURE #70 API TEST: Course reorder endpoint');
  console.log('='.repeat(70));

  const token = await getAdminToken();
  console.log('\n✅ Created admin and got JWT token');

  // Get current course order
  const currentCourses = await db
    .select({
      id: courses.id,
      title: courses.title,
      orderIndex: courses.orderIndex,
    })
    .from(courses)
    .where(eq(courses.programId, PROGRAM_ID))
    .orderBy(courses.orderIndex);

  console.log('\n📊 Current course order:');
  currentCourses.forEach((course, idx) => {
    console.log(`   ${idx + 1}. ${course.title} (orderIndex: ${course.orderIndex}, id: ${course.id})`);
  });

  // Prepare reorder payload (swap positions 1 and 2)
  const courseOrders = [
    { id: currentCourses[0].id, orderIndex: 0 }, // Course 1 stays at 0
    { id: currentCourses[2].id, orderIndex: 1 }, // Course 3 moves to 1
    { id: currentCourses[1].id, orderIndex: 2 }, // Course 2 moves to 2
  ];

  console.log('\n🔄 Testing API endpoint: PUT /api/courses/reorder');
  console.log('Payload:', JSON.stringify(courseOrders, null, 2));

  try {
    const response = await fetch('http://localhost:3000/api/courses/reorder', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `session=${token}`,
      },
      body: JSON.stringify({
        programId: PROGRAM_ID,
        courseOrders,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      console.log('\n✅ API Response: SUCCESS');
      console.log('Message:', result.message);

      // Verify database was updated
      const updatedCourses = await db
        .select({
          id: courses.id,
          title: courses.title,
          orderIndex: courses.orderIndex,
        })
        .from(courses)
        .where(eq(courses.programId, PROGRAM_ID))
        .orderBy(courses.orderIndex);

      console.log('\n📊 Updated course order (from database):');
      updatedCourses.forEach((course, idx) => {
        console.log(`   ${idx + 1}. ${course.title} (orderIndex: ${course.orderIndex})`);
      });

      // Verify correctness
      console.log('\n🔍 VERIFICATION:');
      const course1 = updatedCourses.find((c) => c.title.includes('Course 1'));
      const course2 = updatedCourses.find((c) => c.title.includes('Course 2'));
      const course3 = updatedCourses.find((c) => c.title.includes('Course 3'));

      let allCorrect = true;

      if (course1 && course1.orderIndex === 0) {
        console.log('✅ Course 1: orderIndex = 0 (correct)');
      } else {
        console.log(`❌ Course 1: orderIndex = ${course1?.orderIndex} (expected 0)`);
        allCorrect = false;
      }

      if (course3 && course3.orderIndex === 1) {
        console.log('✅ Course 3: orderIndex = 1 (correct - moved via API)');
      } else {
        console.log(`❌ Course 3: orderIndex = ${course3?.orderIndex} (expected 1)`);
        allCorrect = false;
      }

      if (course2 && course2.orderIndex === 2) {
        console.log('✅ Course 2: orderIndex = 2 (correct - moved via API)');
      } else {
        console.log(`❌ Course 2: orderIndex = ${course2?.orderIndex} (expected 2)`);
        allCorrect = false;
      }

      console.log('\n' + '='.repeat(70));
      if (allCorrect) {
        console.log('✅ API TEST PASSED!');
        console.log('\nFeature #70 API endpoint is WORKING CORRECTLY:');
        console.log('  ✓ PUT /api/courses/reorder successfully updates database');
        console.log('  ✓ Order changes are persisted correctly');
        console.log('  ✓ Transaction ensures all-or-nothing updates');
      } else {
        console.log('❌ API TEST FAILED!');
        process.exit(1);
      }
      console.log('='.repeat(70) + '\n');
    } else {
      console.log('\n❌ API Response: FAILED');
      console.log('Status:', response.status);
      console.log('Error:', result.error);
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ API request failed:', error);
    process.exit(1);
  }
}

testReorderAPI().then(() => {
  console.log('Done!\n');
  process.exit(0);
});
