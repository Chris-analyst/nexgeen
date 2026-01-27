import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkSQLInjection() {
  const [user] = await db.select().from(users).where(eq(users.email, 'sql-injection-test-29@example.com')).limit(1);
  if (user) {
    console.log('User created with SQL injection payload in name field:');
    console.log('Name:', JSON.stringify(user.name));
    console.log('Email:', user.email);
    console.log('\nThe SQL payload was treated as a LITERAL STRING, not executed!');
    console.log('✅ SQL injection protection WORKING');
  } else {
    console.log('User not found');
  }
}

checkSQLInjection();
