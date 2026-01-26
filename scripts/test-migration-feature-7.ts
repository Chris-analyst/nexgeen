import 'dotenv/config';
import postgres from 'postgres';

async function checkMigrationTable() {
  const sql = postgres(process.env.POSTGRES_URL!, { max: 1 });

  try {
    // Get migration records with full details
    const migrations = await sql`
      SELECT * FROM drizzle.__drizzle_migrations
      ORDER BY created_at
    `;

    console.log('Migrations in drizzle.__drizzle_migrations:');
    console.log(`Total: ${migrations.length}\n`);
    migrations.forEach((m: any, i: number) => {
      console.log(`Migration ${i}:`);
      console.log(`  Hash: ${m.hash}`);
      console.log(`  Created: ${m.created_at}`);
      console.log(`  All fields:`, Object.keys(m));
    });

    await sql.end();
  } catch (error) {
    console.error('Error:', error);
    await sql.end();
    process.exit(1);
  }
}

checkMigrationTable();
