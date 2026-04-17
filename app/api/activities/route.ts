import { NextRequest, NextResponse } from 'next/server';
import { createActivity, listActivities } from '@/lib/db';
import type { Activity } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, 'activities', 'read');
  if (auth instanceof NextResponse) return auth;
  try {
    return NextResponse.json(listActivities());
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to list activities' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, 'activities', 'create');
  if (auth instanceof NextResponse) return auth;
  try {
    const body = (await req.json()) as Omit<Activity, 'id' | 'timestamp'>;
    const created = createActivity(body);
    return NextResponse.json(created);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 });
  }
}
