import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function createContactMessagesTable() {
  console.log('Creating contact_messages table...');

  try {
    // Create the table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'new',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log('✅ Table created successfully');

    // Create indexes
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS contact_messages_status_idx ON contact_messages(status);
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages(created_at);
    `);

    console.log('✅ Indexes created successfully');

    // Add check constraint
    try {
      await db.execute(sql`
        ALTER TABLE contact_messages DROP CONSTRAINT IF EXISTS contact_messages_status_check;
      `);
    } catch (e) {
      // Ignore if constraint doesn't exist
    }

    await db.execute(sql`
      ALTER TABLE contact_messages ADD CONSTRAINT contact_messages_status_check
        CHECK (status IN ('new', 'contacted', 'resolved'));
    `);

    console.log('✅ Constraint created successfully');
    console.log('\n✅ contact_messages table is ready!');
  } catch (error) {
    console.error('❌ Error creating table:', error);
    process.exit(1);
  }
}

createContactMessagesTable();
