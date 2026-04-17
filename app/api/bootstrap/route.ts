import { NextRequest, NextResponse } from 'next/server';
import { getBootstrapPayload } from '@/lib/db';
import { requireSessionOnly } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireSessionOnly(req);
    if (session instanceof NextResponse) return session;
    const payload = getBootstrapPayload(session.sub);
    return NextResponse.json(payload);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}
