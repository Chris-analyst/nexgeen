import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const allUsers = await db.select().from(users);
  console.log('Total users:', allUsers.length);

  const admins = await db.select().from(users).where(eq(users.role, 'admin'));
  console.log('Admin users found:', admins.length);
  admins.forEach(admin => {
    console.log(' -', admin.email, '(ID:', admin.id, ')');
  });

  const students = await db.select().from(users).where(eq(users.role, 'student'));
  console.log('Student users found:', students.length);
  students.slice(0, 5).forEach(student => {
    console.log(' -', student.email, '(ID:', student.id, ')');
  });
}

checkAdmin().catch(console.error);
