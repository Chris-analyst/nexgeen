import { db } from './lib/db/drizzle';

/**
 * Create success_tokens table manually using raw SQL
 */
async function createSuccessTokensTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS success_tokens (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      token VARCHAR(255) NOT NULL UNIQUE,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
      stripe_session_id VARCHAR(255) NOT NULL,
      consumed BOOLEAN NOT NULL DEFAULT FALSE,
      consumed_at TIMESTAMP,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS success_tokens_user_id_idx ON success_tokens(user_id);
    CREATE INDEX IF NOT EXISTS success_tokens_enrollment_id_idx ON success_tokens(enrollment_id);
    CREATE INDEX IF NOT EXISTS success_tokens_session_id_idx ON success_tokens(stripe_session_id);
    CREATE INDEX IF NOT EXISTS success_tokens_consumed_idx ON success_tokens(consumed);
    CREATE INDEX IF NOT EXISTS success_tokens_expires_at_idx ON success_tokens(expires_at);
  `;

  try {
    await db.execute(sql);
    console.log('✅ success_tokens table created successfully');
  } catch (error) {
    console.error('❌ Error creating success_tokens table:', error);
    throw error;
  }
}

createSuccessTokensTable();
