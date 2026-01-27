import { db } from './lib/db/drizzle';
import { users, programs, courses } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function setupFeature270Test() {
  console.log('Setting up test data for Feature #270: Admin action logging...');

  // Create admin user
  const adminId = crypto.randomUUID();
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await db.insert(users).values({
    id: adminId,
    email: 'admin_feature_270@test.com',
    passwordHash: hashedPassword,
    role: 'admin',
    name: 'Admin Feature 270',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log('✅ Admin user created');
  console.log('Email: admin_feature_270@test.com');
  console.log('Password: admin123');
  console.log('Admin ID:', adminId);

  // Create test program to delete
  const programId = crypto.randomUUID();
  await db.insert(programs).values({
    id: programId,
    title: 'Feature 270 Test Program',
    description: 'This program will be deleted to test admin action logging',
    type: 'self_paced',
    selfPacedPrice: '299.00',
    instructorLedPrice: '0.00',
    isPublished: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log('✅ Test program created');
  console.log('Program ID:', programId);
  console.log('Program title: Feature 270 Test Program');

  console.log('\n✅ Setup complete! Ready to test Feature #270');
}

setupFeature270Test()
  .then(() => {
    console.log('\n✅ Test data setup completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  });
