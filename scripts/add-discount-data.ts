import { db } from '../lib/db/drizzle';
import { programs } from '../lib/db/schema';
import { sql } from 'drizzle-orm';

async function addDiscountData() {
  console.log('Adding discount data to programs...');

  try {
    // Update first program with 50% discount that expires in 30 days
    const result1 = await db
      .update(programs)
      .set({
        discountPercentage: 50,
        discountValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      })
      .where(sql`id = (SELECT id FROM programs ORDER BY created_at LIMIT 1)`);
    console.log('✓ Added 50% discount to first program');

    // Update second program with 25% discount that never expires
    const result2 = await db
      .update(programs)
      .set({
        discountPercentage: 25,
        discountValidUntil: null, // Never expires
      })
      .where(sql`id = (SELECT id FROM programs ORDER BY created_at OFFSET 1 LIMIT 1)`);
    console.log('✓ Added 25% discount to second program');

    // Update third program with expired discount (for testing expired logic)
    const expiredDate = new Date();
    expiredDate.setDate(expiredDate.getDate() - 10); // 10 days ago
    const result3 = await db
      .update(programs)
      .set({
        discountPercentage: 30,
        discountValidUntil: expiredDate,
      })
      .where(sql`id = (SELECT id FROM programs ORDER BY created_at OFFSET 2 LIMIT 1)`);
    console.log('✓ Added expired discount to third program');

    console.log('\nDiscount data added successfully!');
    console.log('- Program 1: 50% OFF (expires in 30 days)');
    console.log('- Program 2: 25% OFF (never expires)');
    console.log('- Program 3: 30% OFF (expired 10 days ago - should not show)');
  } catch (error) {
    console.error('Failed to add discount data:', error);
    process.exit(1);
  }
}

addDiscountData();
