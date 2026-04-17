import { NextRequest, NextResponse } from 'next/server';
import { requireSessionOnly } from '@/lib/api-auth';
import { updateUserName } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest) {
  const session = await requireSessionOnly(req);
  if (session instanceof NextResponse) return session;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const name = typeof body === 'object' && body !== null && 'name' in body ? String((body as { name: unknown }).name) : '';

  const updated = updateUserName(session.sub, name);
  if (!updated) {
    return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
  }

  return NextResponse.json({ user: updated });
}
