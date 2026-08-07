import { auth, clerkClient } from '@clerk/nextjs/server';

/* Server-only helper for the /api/admin/* route handlers. Confirms
   the caller is signed in AND has publicMetadata.role === 'admin'
   before letting any user-management API run — the client-side
   role check in app/admin/layout.js keeps a regular user from ever
   *seeing* the admin UI, but this is what stops them from hitting
   the API directly with curl. */
export async function requireAdmin() {
  const { userId } = await auth();
    console.log('Caller userId:', userId);
  if (!userId) return { error: 'Unauthorized', status: 401 };

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  if (user.publicMetadata?.role !== 'admin') {
    return { error: 'Forbidden — admin only', status: 403 };
  }
  return { client, userId };
}
