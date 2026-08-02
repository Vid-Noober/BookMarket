import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminGuard.server';

export async function POST(req, { params }) {
  const guard = await requireAdmin();
  if (guard.error) return NextResponse.json({ error: guard.error }, { status: guard.status });

  await guard.client.users.unbanUser(params.id);
  return NextResponse.json({ ok: true });
}
