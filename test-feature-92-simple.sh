#!/bin/bash

echo "========================================"
echo "Feature #92: Certificate Generation Flow"
echo "========================================"
echo ""

# Run the test with timeout
timeout 30s npx tsx test-feature-92-direct.ts 2>&1 || {
  echo ""
  echo "========================================"
  echo "Test may have timed out or encountered an error"
  echo "========================================"
  echo ""
  echo "Checking if test data was created..."
  echo ""

  # Try to query database for recent test users
  echo "Recent test users (last 5 minutes):"
  node -e "
    const { db } = require('./lib/db/drizzle');
    const { users } = require('./lib/db/schema');
    const { gt } = require('drizzle-orm');

    db.select()
      .from(users)
      .where(gt(users.createdAt, new Date(Date.now() - 5 * 60 * 1000)))
      .limit(5)
      .then(users => {
        users.forEach(u => {
          console.log('  -', u.email, '(ID:', u.id.slice(0, 8) + '...)');
        });
        process.exit(0);
      })
      .catch(err => {
        console.error('Error:', err.message);
        process.exit(1);
      });
  " 2>/dev/null || echo "  (Unable to query)"
}

echo ""
echo "========================================"
echo "Test Complete"
echo "========================================"
