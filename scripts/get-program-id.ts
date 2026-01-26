import { db } from './db';
import { programs } from './db/schema';

async function main() {
  const prog = await db.select().from(programs).limit(1);
  console.log(prog[0]?.id);
}

main();
