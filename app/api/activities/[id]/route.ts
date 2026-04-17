import { NextRequest, NextResponse } from 'next/server';
import { updateActivity, deleteActivity } from '@/lib/db';
import type { Activity } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'activities', 'update');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const raw = (await req.json()) as Partial<
      Pick<Activity, 'type' | 'title' | 'description'>
    >;
    const updated = updateActivity(id, {
      type: raw.type,
      title: raw.title,
      description: raw.description,
    });
    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to update activity' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'activities', 'delete');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const ok = deleteActivity(id);
    if (!ok) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to delete activity' }, { status: 500 });
  }
}
