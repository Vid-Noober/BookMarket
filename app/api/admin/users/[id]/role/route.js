import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminGuard.server';

export async function POST(req, { params }) {
  const guard = await requireAdmin();
  if (guard.error) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { role } = await req.json();
  if (role !== 'admin' && role !== 'user') {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }
  await guard.client.users.updateUserMetadata(params.id, { publicMetadata: { role } });
  return NextResponse.json({ ok: true });
}
