import { shouldRefreshSession } from './lib/auth/session';

async function test() {
  const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoiM2Y1MTViYzUtYmYxOC00MzUxLWIxZmQtYmFhMjYzYTVkZjMxIn0sImV4cGlyZXMiOiIyMDI2LTAxLTI1VDE3OjE4OjExLjAwMFoiLCJpYXQiOjE3Njg4Mzc0OTEsImV4cCI6MTc2OTM2MTQ5MX0.RhKJSwL0xVQ4BqN8YwDJmLGLzKcJq5Qy3h7qE9BkAuc';

  const result = await shouldRefreshSession(testToken);
  console.log('Refresh check result:', result);
}

test().then(() => process.exit(0));
