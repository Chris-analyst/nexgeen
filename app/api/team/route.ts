import { getUser } from '@/lib/db/queries';

export async function GET() {
  // Team-based API not implemented for NexGeen training platform
  // Returns null team data since platform uses individual enrollment
  const user = await getUser();
  return Response.json({ team: null, user: user ? { id: user.id, name: user.name, email: user.email } : null });
}
