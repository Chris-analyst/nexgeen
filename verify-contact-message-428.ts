import { db } from './lib/db/drizzle';
import { contactMessages } from './lib/db/schema';

async function verifyContactMessage() {
  console.log('Verifying contact message for feature #428...\n');

  const messages = await db
    .select()
    .from(contactMessages)
    .orderBy(contactMessages.createdAt);

  console.log(`Found ${messages.length} contact messages:\n`);

  // Find our test message
  const testMessage = messages.find(m =>
    m.name === 'TEST_428_FEATURE_USER' &&
    m.email === 'test_428_verify@example.com'
  );

  if (testMessage) {
    console.log('✅ TEST MESSAGE FOUND IN DATABASE!');
    console.log('ID:', testMessage.id);
    console.log('Name:', testMessage.name);
    console.log('Email:', testMessage.email);
    console.log('Message:', testMessage.message?.substring(0, 100) + '...');
    console.log('Status:', testMessage.status);
    console.log('Created At:', testMessage.createdAt);

    // Delete the test message
    await db.delete(contactMessages).where(require('drizzle-orm').eq(contactMessages.id, testMessage.id));
    console.log('\n✅ Test message deleted from database');
  } else {
    console.log('❌ Test message NOT found in database!');
    console.log('\nAll messages:');
    messages.forEach(m => {
      console.log(`- ${m.name} (${m.email}): ${m.message?.substring(0, 50)}...`);
    });
  }
}

verifyContactMessage();
