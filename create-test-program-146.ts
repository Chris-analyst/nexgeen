import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function createTestProgram() {
  try {
    const [program] = await db.insert(programs).values({
      title: 'Test Program 146 - Deep Link Test',
      slug: 'test-program-146-deep-link',
      description: 'This program tests Feature #146: Deep link to deleted resource',
      duration: '4 weeks',
      price: 299,
      category: 'Engineering',
      level: 'Intermediate',
      published: true,
    }).returning();

    console.log('✅ Test program created:');
    console.log('   ID:', program.id);
    console.log('   Title:', program.title);
    console.log('   Slug:', program.slug);
    console.log('');
    console.log('Test this URL: http://localhost:3000/programs/' + program.id);
  } catch (error) {
    console.error('❌ Error creating test program:', error);
  } finally {
    process.exit(0);
  }
}

createTestProgram();
