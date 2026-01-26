import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function testColumn() {
  try {
    const result = await db.select({ id: users.id, totpSecret: users.totpSecret }).from(users).limit(1);
    console.log('✅ Database query successful, totp_secret column exists');
    console.log('Result:', result);
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testColumn();
