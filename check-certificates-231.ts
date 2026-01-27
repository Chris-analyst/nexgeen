import { db } from './lib/db/drizzle';
import { certificates, users, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCertificates() {
  console.log('Checking for certificates...');

  // Get all certificates
  const allCerts = await db.select().from(certificates);
  console.log(`\nTotal certificates: ${allCerts.length}`);

  if (allCerts.length === 0) {
    console.log('No certificates found. Creating test certificate...');

    // Get a test user (student)
    const testUsers = await db.select().from(users).limit(5);
    console.log('\nTest users:');
    testUsers.forEach((u, i) => {
      console.log(`${i + 1}. ${u.email} (role: ${u.role})`);
    });

    const studentUser = testUsers.find(u => u.role === 'student');
    if (studentUser) {
      console.log(`\nUsing student: ${studentUser.email}`);

      // Get enrollments for this student
      const studentEnrollments = await db.select()
        .from(enrollments)
        .where(eq(enrollments.userId, studentUser.id));

      console.log(`\nFound ${studentEnrollments.length} enrollments`);

      if (studentEnrollments.length > 0) {
        const enrollment = studentEnrollments[0];

        // Create a test certificate with a specific completion date
        const completionDate = new Date('2025-01-15T10:30:00Z');
        const newCert = await db.insert(certificates).values({
          userId: studentUser.id,
          enrollmentId: enrollment.id,
          issuedDate: completionDate,
          certificateUrl: '/certificates/test-cert.pdf'
        }).returning();

        console.log('\nCreated test certificate:');
        console.log(`- ID: ${newCert[0].id}`);
        console.log(`- User ID: ${newCert[0].userId}`);
        console.log(`- Enrollment ID: ${newCert[0].enrollmentId}`);
        console.log(`- Issued Date: ${newCert[0].issuedDate}`);
        console.log(`- Certificate URL: ${newCert[0].certificateUrl}`);

        return {
          user: studentUser,
          certificate: newCert[0]
        };
      }
    }
  } else {
    // Display existing certificates
    console.log('\nExisting certificates:');
    for (const cert of allCerts) {
      const user = await db.select().from(users).where(eq(users.id, cert.userId)).limit(1);
      console.log(`\nCertificate ID: ${cert.id}`);
      console.log(`- User: ${user[0]?.email || 'Unknown'}`);
      console.log(`- Issued Date: ${cert.issuedDate}`);
      console.log(`- Certificate URL: ${cert.certificateUrl}`);

      return {
        user: user[0],
        certificate: cert
      };
    }
  }

  return null;
}

checkCertificates()
  .then(result => {
    if (result) {
      console.log('\n=== TEST USER CREDENTIALS ===');
      console.log(`Email: ${result.user.email}`);
      console.log(`Role: ${result.user.role}`);
      console.log('=============================\n');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
