import { NextRequest, NextResponse } from 'next/server';
import { updateContact, deleteContact, countDealsForContact } from '@/lib/db';
import type { Contact } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'contacts', 'update');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    const patch = (await req.json()) as Partial<Contact>;
    const updated = updateContact(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const auth = await requireAuth(req, 'contacts', 'delete');
  if (auth instanceof NextResponse) return auth;
  try {
    const { id } = await ctx.params;
    if (countDealsForContact(id) > 0) {
      return NextResponse.json(
        { error: 'Reassign or delete deals linked to this contact first' },
        { status: 409 }
      );
    }
    const ok = deleteContact(id);
    if (!ok) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
  }
}
