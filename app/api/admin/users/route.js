import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminGuard.server';

// GET /api/admin/users — lists every Clerk user for the admin
// "User Management" page. Only reachable server-side with the
// Clerk secret key, which is why this can't just be a client hook.
export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const list = await guard.client.users.getUserList({ limit: 200, orderBy: '-created_at' });
  const users = list.data.map(u => ({
    id: u.id,
    name: u.fullName || u.username || u.primaryEmailAddress?.emailAddress || 'User',
    email: u.emailAddresses.find(e => e.id === u.primaryEmailAddressId)?.emailAddress || u.emailAddresses[0]?.emailAddress || '',
    role: u.publicMetadata?.role === 'admin' ? 'admin' : 'user',
    banned: !!u.banned,
  }));
  return NextResponse.json(users);
}
