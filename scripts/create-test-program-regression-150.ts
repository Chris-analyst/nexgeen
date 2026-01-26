import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './lib/db-schema';

const sqlite = new Database('local.db');
const db = drizzle(sqlite, { schema });

async function createTestProgram() {
  const timestamp = Date.now();
  const programTitle = `Feature 150 Regression Test ${timestamp}`;

  const result = await db.insert(schema.programs)
    .values({
      title: programTitle,
      description: 'Test program for Feature #150 regression test - double-click delete prevention',
      price: 99.99,
      format: 'self_paced',
      status: 'published',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  console.log('Created test program:', result[0]);
  console.log('Program ID:', result[0].id);
  console.log('Program Title:', result[0].title);
}

createTestProgram()
  .then(() => {
    console.log('\n✅ Test program created successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error creating test program:', error);
    process.exit(1);
  });
