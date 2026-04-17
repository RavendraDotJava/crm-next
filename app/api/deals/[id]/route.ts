import { NextRequest, NextResponse } from 'next/server';
import { updateDeal, deleteDeal } from '@/lib/db';
import type { Deal } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'deals', 'update');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const raw = (await req.json()) as Record<string, unknown>;
    const patch: Partial<Deal> = {};
    if (raw.title !== undefined) patch.title = String(raw.title);
    if (raw.company !== undefined) patch.company = String(raw.company);
    if (raw.value !== undefined) patch.value = Number(raw.value);
    if (raw.probability !== undefined) patch.probability = Number(raw.probability);
    if (raw.status !== undefined) patch.status = raw.status as Deal['status'];
    if (raw.contactId !== undefined) patch.contactId = String(raw.contactId);
    if (raw.dueDate !== undefined) patch.dueDate = new Date(String(raw.dueDate));
    if (raw.createdAt !== undefined) patch.createdAt = new Date(String(raw.createdAt));

    const updated = updateDeal(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'deals', 'delete');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const ok = deleteDeal(id);
    if (!ok) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to delete deal' }, { status: 500 });
  }
}
