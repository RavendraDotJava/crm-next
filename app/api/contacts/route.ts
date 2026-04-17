import { NextRequest, NextResponse } from 'next/server';
import { createContact, listContacts } from '@/lib/db';
import type { Contact } from '@/lib/types';
import { requireAuth } from '@/lib/api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, 'contacts', 'read');
  if (auth instanceof NextResponse) return auth;
  try {
    return NextResponse.json(listContacts());
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to list contacts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, 'contacts', 'create');
  if (auth instanceof NextResponse) return auth;
  try {
    const body = (await req.json()) as Omit<Contact, 'id' | 'createdAt'>;
    const created = createContact(body);
    return NextResponse.json(created);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 });
  }
}
