import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './db/schema';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nexgeen';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function checkEmployerInquiry() {
  try {
    console.log('Checking for employer inquiry with company name: TEST_COMPANY_VERIFY_71\n');

    const inquiries = await db.query.employerInquiries.findMany({
      where: (eq(schema.employerInquiries.companyName, 'TEST_COMPANY_VERIFY_71'))
    });

    if (inquiries.length > 0) {
      console.log('✅ FOUND: Employer inquiry persisted to database!\n');
      console.log('Inquiry details:');
      inquiries.forEach(inquiry => {
        console.log('----------------------------------------');
        console.log(`ID: ${inquiry.id}`);
        console.log(`Company Name: ${inquiry.companyName}`);
        console.log(`Contact Person: ${inquiry.contactPerson}`);
        console.log(`Email: ${inquiry.email}`);
        console.log(`Phone: ${inquiry.phone || 'N/A'}`);
        console.log(`Requirements: ${inquiry.requirements}`);
        console.log(`Status: ${inquiry.status}`);
        console.log(`Created At: ${inquiry.createdAt}`);
        console.log('----------------------------------------');
      });
      return inquiries[0];
    } else {
      console.log('❌ NOT FOUND: Employer inquiry NOT found in database!');
      console.log('The form submission did not persist correctly.');
      return null;
    }
  } catch (error) {
    console.error('Error checking database:', error);
    throw error;
  } finally {
    await client.end();
  }
}

checkEmployerInquiry()
  .then(result => {
    if (result) {
      console.log('\n✅ Feature #71 VERIFICATION STEP: Database record exists');
    } else {
      console.log('\n❌ Feature #71 VERIFICATION STEP: Database record NOT found');
    }
  })
  .catch(err => {
    console.error('Script failed:', err);
    process.exit(1);
  });
