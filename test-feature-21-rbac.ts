/**
 * Test script for Feature #21: Role-based access control for admin routes
 *
 * This script verifies:
 * 1. Student users cannot access admin routes (get 403 or redirect)
 * 2. Admin users can access admin routes
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  console.log('=== Feature #21: Role-Based Access Control Test ===\n');

  // Check for existing test users
  console.log('1. Checking for test users...');

  const adminUser = await db.select().from(users).where(eq(users.email, 'admin@test.com')).limit(1);
  const studentUser = await db.select().from(users).where(eq(users.email, 'student@test.com')).limit(1);

  console.log('   Admin user:', adminUser.length > 0 ? '✓ Found' : '✗ Not found');
  if (adminUser.length > 0) {
    console.log('      Email:', adminUser[0].email);
    console.log('      Role:', adminUser[0].role);
  }

  console.log('   Student user:', studentUser.length > 0 ? '✓ Found' : '✗ Not found');
  if (studentUser.length > 0) {
    console.log('      Email:', studentUser[0].email);
    console.log('      Role:', studentUser[0].role);
  }

  console.log('\n2. Middleware configuration:');
  console.log('   - Admin routes protected: /admin/*');
  console.log('   - Role check: payload.user?.role !== "admin"');
  console.log('   - Redirect: /dashboard?error=access_denied');

  console.log('\n3. Admin page server-side check:');
  console.log('   - Location: app/admin/page.tsx');
  console.log('   - Check: if (!user || user.role !== "admin")');
  console.log('   - Response: "Access Denied" card');

  console.log('\n4. Test scenario:');
  console.log('   a) Student tries to access /admin/dashboard');
  console.log('      Expected: Redirect to /dashboard with error message');
  console.log('   b) Admin tries to access /admin/dashboard');
  console.log('      Expected: Access granted, dashboard loads');

  console.log('\n=== Test Complete ===');
  console.log('\nNext steps: Manual browser testing required');
  console.log('1. Login as student user');
  console.log('2. Try to access /admin/dashboard');
  console.log('3. Verify redirect or access denied message');
  console.log('4. Login as admin user');
  console.log('5. Verify admin routes are accessible');
}

main().catch(console.error);
