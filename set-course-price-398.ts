import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import 'dotenv/config';

async function setCoursePrice() {
  console.log('🔄 Setting course price for testing Feature #398...');

  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('POSTGRES_URL environment variable is not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    // Get a course to update
    const courses = await client`
      SELECT id, title, price
      FROM courses
      LIMIT 1
    `;

    if (courses.length === 0) {
      console.log('❌ No courses found in database');
      return;
    }

    const course = courses[0];
    console.log(`📚 Found course: ${course.title} (${course.id})`);
    console.log(`   Current price: $${course.price}`);

    // Set a test price of $49.99
    const newPrice = '49.99';
    await client`
      UPDATE courses
      SET price = ${newPrice}
      WHERE id = ${course.id}
    `;

    console.log(`✅ Updated course price to $${newPrice}`);

    // Verify the update
    const updated = await client`
      SELECT id, title, price
      FROM courses
      WHERE id = ${course.id}
    `;

    console.log(`\n✅ Verified: ${updated[0].title} now costs $${updated[0].price}`);
    console.log(`\n📝 Course ID: ${course.id}`);
    console.log(`Use this ID to test the purchase flow:`);
    console.log(`  - Navigate to a program page`);
    console.log(`  - Click on a course modal`);
    console.log(`  - Click "Buy This Course" button`);
    console.log(`  - Should redirect to Stripe checkout`);

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

setCoursePrice().catch(console.error);
