import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupFeature69() {
  const studentEmail = 'teststudent_feature69_1769524819210@test.com';
  const adminEmail = 'admin_feature69_1769524973238@test.com';

  console.log('Cleaning up Feature #69 test data...');
  console.log('');

  // Find test users
  const [student] = await db.select().from(users).where(eq(users.email, studentEmail));
  const [admin] = await db.select().from(users).where(eq(users.email, adminEmail));

  // Delete consultations for these users
  if (student) {
    const deletedStudentConsultations = await db.delete(consultations).where(eq(consultations.userId, student.id));
    console.log('✅ Deleted consultations for student:', studentEmail);
  }

  if (admin) {
    const deletedAdminConsultations = await db.delete(consultations).where(eq(consultations.userId, admin.id));
    console.log('✅ Deleted consultations for admin:', adminEmail);
  }

  // Delete users
  if (student) {
    await db.delete(users).where(eq(users.id, student.id));
    console.log('✅ Deleted student user:', studentEmail);
  }

  if (admin) {
    await db.delete(users).where(eq(users.id, admin.id));
    console.log('✅ Deleted admin user:', adminEmail);
  }

  console.log('');
  console.log('Cleanup complete!');
  process.exit(0);
}

cleanupFeature69().catch(console.error);
