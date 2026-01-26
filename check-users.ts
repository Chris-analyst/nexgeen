const { db } = require('./lib/db/drizzle');
const { users } = require('./lib/db/schema');

(async () => {
  const userList = await db.select({ id: users.id, email: users.email, role: users.role }).from(users).limit(5);
  console.log('Test users:');
  userList.forEach(u => console.log(`  ${u.email} (role: ${u.role})`));
  process.exit(0);
})();
