import { db } from './lib/db/drizzle';
import { orders } from './lib/db/schema';
import { desc } from 'drizzle-orm';

async function checkOrders() {
  const allOrders = await db.query.orders.findMany({
    orderBy: (orders, { desc }) => [desc(orders.createdAt)],
    columns: {
      id: true,
      createdAt: true,
      amount: true,
      status: true,
    },
  });

  console.log('\n=== All Orders in Database ===\n');
  const now = new Date();
  console.log('Current server time:', now.toISOString());
  console.log('Current server date:', now.toDateString());
  console.log('');

  allOrders.forEach((order, index) => {
    const orderDate = new Date(order.createdAt);
    const daysDiff = Math.floor((now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));

    console.log(`${index + 1}. Order ID: ${order.id.slice(0, 8)}...`);
    console.log(`   Created: ${order.createdAt.toISOString()}`);
    console.log(`   Date: ${orderDate.toDateString()}`);
    console.log(`   Days ago: ${daysDiff}`);
    console.log(`   Amount: ${order.amount} ${order.status}`);
    console.log('');
  });

  // Test filters
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  console.log('=== Filter Boundaries ===\n');
  console.log('Start of today:', startOfToday.toISOString());
  console.log('End of today:', today.toISOString());
  console.log('7 days ago:', sevenDaysAgo.toISOString());
  console.log('30 days ago:', thirtyDaysAgo.toISOString());
  console.log('');

  // Count orders in each range
  const todayOrders = allOrders.filter(o => {
    const d = new Date(o.createdAt);
    return d >= startOfToday && d <= today;
  });

  const last7Days = allOrders.filter(o => {
    const d = new Date(o.createdAt);
    return d >= sevenDaysAgo && d <= today;
  });

  const last30Days = allOrders.filter(o => {
    const d = new Date(o.createdAt);
    return d >= thirtyDaysAgo && d <= today;
  });

  console.log('=== Expected Counts ===\n');
  console.log('Today filter:', todayOrders.length, 'orders');
  console.log('Last 7 days:', last7Days.length, 'orders');
  console.log('Last 30 days:', last30Days.length, 'orders');
  console.log('Total:', allOrders.length, 'orders');
}

checkOrders()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
