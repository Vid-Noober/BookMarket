import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminGuard.server';

export async function POST(req, { params }) {
  const { error, status, client } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const { role } = await req.json();
  if (!['admin', 'user'].includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  await client.users.updateUserMetadata(params.id, { publicMetadata: { role } });
  return NextResponse.json({ ok: true });
}
