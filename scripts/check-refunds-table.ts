import { db } from '../lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function checkTable() {
  try {
    const result = await sql`
      SELECT table_name, table_type
      FROM information_schema.tables
      WHERE table_name = 'refunds'
    `;
    console.log('Refunds table check:', result);

    const enumCheck = await sql`
      SELECT typname FROM pg_type WHERE typname = 'refund_status'
    `;
    console.log('Refund status enum check:', enumCheck);
  } catch (error) {
    console.error('Error:', error);
  }
}

checkTable().then(() => process.exit(0));
