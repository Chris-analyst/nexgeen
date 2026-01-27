import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const allUsers = await db.select().from(users);
  process.stdout.write('Total users: ' + allUsers.length + '\n');

  const adminUsers = allUsers.filter(u => u.role === 'admin');
  process.stdout.write('Admin users: ' + adminUsers.length + '\n');

  if (adminUsers.length > 0) {
    process.stdout.write('\nAdmin user details:\n');
    adminUsers.forEach(u => {
      process.stdout.write(`- Email: ${u.email}, Name: ${u.name}, Role: ${u.role}\n`);
    });
  } else {
    process.stdout.write('\nNo admin users found. Here are all users:\n');
    allUsers.forEach(u => {
      process.stdout.write(`- Email: ${u.email}, Name: ${u.name}, Role: ${u.role}\n`);
    });
  }

  process.exit(0);
}

checkAdmin().catch(console.error);
