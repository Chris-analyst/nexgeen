import { client } from './lib/db/drizzle';
import dotenv from 'dotenv';

dotenv.config();

async function checkProgramsSchema() {
  const columns = await client`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'programs'
    ORDER BY ordinal_position
  `;

  console.log('Programs table columns:');
  columns.forEach((col: any) => {
    console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
  });
}

checkProgramsSchema();
