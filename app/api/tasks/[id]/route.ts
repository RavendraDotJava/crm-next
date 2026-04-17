import { NextRequest, NextResponse } from 'next/server';
import { updateTask, deleteTask } from '@/lib/db';
import type { Task } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'tasks', 'update');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const raw = (await req.json()) as Record<string, unknown>;
    const patch: Partial<Task> = {};
    if (raw.title !== undefined) patch.title = String(raw.title);
    if (raw.description !== undefined) patch.description = String(raw.description);
    if (raw.priority !== undefined) patch.priority = raw.priority as Task['priority'];
    if (raw.status !== undefined) patch.status = raw.status as Task['status'];
    if (raw.dueDate !== undefined) patch.dueDate = new Date(String(raw.dueDate));
    if (raw.assignedTo !== undefined) patch.assignedTo = String(raw.assignedTo);
    if (raw.relatedDealId !== undefined) {
      patch.relatedDealId =
        raw.relatedDealId === null || raw.relatedDealId === ''
          ? undefined
          : String(raw.relatedDealId);
    }
    if (raw.createdAt !== undefined) patch.createdAt = new Date(String(raw.createdAt));

    const updated = updateTask(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'tasks', 'delete');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const ok = deleteTask(id);
    if (!ok) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
