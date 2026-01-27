import { db } from './lib/db/drizzle';
import { enrollments, orders } from './lib/db/schema';
import { eq, and, desc } from 'drizzle-orm';

async function checkExistingData() {
  const userId = '4daad6ce-f76e-42f0-b629-fc685dc821f3';
  const programId = 'cb1529c4-24fa-4acc-b884-0f27e0f8d6b8';

  // Check existing enrollments
  const userEnrollments = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, userId));

  console.log('Existing enrollments for user:', userEnrollments.length);
  userEnrollments.forEach(e => {
    console.log(`  - Program: ${e.programId}, Status: ${e.status}, Enrolled: ${e.enrolledAt}`);
  });

  // Check existing orders
  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));

  console.log('\nExisting orders for user:', userOrders.length);
  userOrders.forEach(o => {
    console.log(`  - Program: ${o.programId}, Amount: ${o.amount}, Status: ${o.status}, PI: ${o.stripePaymentIntentId}`);
  });

  // Check if already enrolled in this specific program
  const alreadyEnrolled = userEnrollments.some(e => e.programId === programId);
  console.log('\nAlready enrolled in test program:', alreadyEnrolled ? 'YES' : 'NO');

  if (alreadyEnrolled) {
    console.log('User is already enrolled. Need to use a different program or user.');
  }
}

checkExistingData();
