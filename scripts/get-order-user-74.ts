import { db } from '../lib/db/drizzle';
import { orders, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function getOrderUser() {
  const order = await db.select().from(orders).limit(1);

  if (order.length === 0) {
    console.log('No orders found');
    process.exit(1);
  }

  const user = await db.select().from(users).where(eq(users.id, order[0].userId)).limit(1);

  if (user.length === 0) {
    console.log('User not found');
    process.exit(1);
  }

  console.log(JSON.stringify({
    email: user[0].email,
    name: user[0].name,
    userId: user[0].id,
    orderId: order[0].id,
    programId: order[0].programId,
    amount: order[0].amount,
    status: order[0].status
  }, null, 2));
}

getOrderUser()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
