import { NextRequest, NextResponse } from 'next/server';
import { createTask, listTasks } from '@/lib/db';
import type { Task } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseTaskInput(body: Record<string, unknown>): Omit<Task, 'id' | 'createdAt'> {
  return {
    title: String(body.title),
    description: String(body.description ?? ''),
    priority: body.priority as Task['priority'],
    status: body.status as Task['status'],
    dueDate: new Date(
      typeof body.dueDate === 'string' ? body.dueDate : (body.dueDate as Date).toISOString()
    ),
    assignedTo: String(body.assignedTo),
    relatedDealId:
      body.relatedDealId === undefined || body.relatedDealId === null || body.relatedDealId === ''
        ? undefined
        : String(body.relatedDealId),
  };
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, 'tasks', 'read');
  if (auth instanceof NextResponse) return auth;
  try {
    return NextResponse.json(listTasks());
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to list tasks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, 'tasks', 'create');
  if (auth instanceof NextResponse) return auth;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const created = createTask(parseTaskInput(body));
    return NextResponse.json(created);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
