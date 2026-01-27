import { db } from './lib/db/drizzle';
import { orders, enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkFailedEnrollments() {
  const failedOrderIds = [
    '8414f911-29b3-4026-a4a1-c5ae95a74b72',
    '8dedea4f-82e9-4563-938d-48d80ca5b494'
  ];

  console.log('=== INVESTIGATING FAILED ENROLLMENTS ===\n');

  for (const orderId of failedOrderIds) {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) {
      console.log('Order not found:', orderId);
      continue;
    }

    console.log('Order:', order.id);
    console.log('  User ID:', order.userId);
    console.log('  Program ID:', order.programId);
    console.log('  Payment Intent:', order.stripePaymentIntentId);
    console.log('  Created:', order.createdAt);

    // Check if user exists
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, order.userId))
      .limit(1);

    console.log('  User exists:', user ? 'YES' : 'NO');
    if (user) console.log('  User email:', user.email);

    // Check if program exists
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.id, order.programId))
      .limit(1);

    console.log('  Program exists:', program ? 'YES' : 'NO');
    if (program) console.log('  Program title:', program.title);

    // Check if enrollment exists now
    const [enrollment] = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.userId, order.userId))
      .limit(1);

    console.log('  Has ANY enrollment:', enrollment ? 'YES' : 'NO');
    if (enrollment) console.log('  Enrollment program:', enrollment.programId);

    console.log('');
  }
}

checkFailedEnrollments();
