import { db } from './lib/db/drizzle';
import { successTokens } from './lib/db/schema';

async function checkTable() {
  try {
    // Try to query the success_tokens table
    const result = await db.select().from(successTokens).limit(1);
    console.log('✅ success_tokens table exists and is accessible');
    console.log('Current tokens:', result.length);
  } catch (error) {
    console.error('❌ Error accessing success_tokens table:', error);
    console.log('The table might not exist yet. You may need to run drizzle-kit push manually.');
  }
}

checkTable();
