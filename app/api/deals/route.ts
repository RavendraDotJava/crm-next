import { NextRequest, NextResponse } from 'next/server';
import { createDeal, listDeals } from '@/lib/db';
import type { Deal } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseDealInput(body: Record<string, unknown>): Omit<Deal, 'id' | 'createdAt'> {
  return {
    title: String(body.title),
    company: String(body.company),
    value: Number(body.value),
    probability: Number(body.probability),
    status: body.status as Deal['status'],
    contactId: String(body.contactId),
    dueDate: new Date(
      typeof body.dueDate === 'string' ? body.dueDate : (body.dueDate as Date).toISOString()
    ),
  };
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, 'deals', 'read');
  if (auth instanceof NextResponse) return auth;
  try {
    return NextResponse.json(listDeals());
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to list deals' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, 'deals', 'create');
  if (auth instanceof NextResponse) return auth;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const input = parseDealInput(body);
    const created = createDeal(input, { actorUserId: auth.sub });
    return NextResponse.json(created);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}
