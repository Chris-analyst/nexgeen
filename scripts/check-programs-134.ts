import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function main() {
  const progs = await db.select().from(programs).limit(5);
  console.log('Available programs:');
  progs.forEach(p => {
    console.log(`ID: ${p.id}, Name: ${p.title}, Price: ${p.price}`);
  });
}

main();
