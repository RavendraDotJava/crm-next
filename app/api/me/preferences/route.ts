import { NextRequest, NextResponse } from 'next/server';
import { requireSessionOnly } from '@/lib/api-auth';
import { patchUserPreferences } from '@/lib/db';
import type { UserPreferences, UserPreferencesPatch } from '@/lib/types';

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

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const patch: UserPreferencesPatch = {};

  if (b.notifications && typeof b.notifications === 'object' && b.notifications !== null) {
    const n = b.notifications as Record<string, unknown>;
    const keys = [
      'dealUpdates',
      'taskReminders',
      'contactChanges',
      'teamActivity',
      'weeklySummary',
    ] as const;
    const partial: Partial<UserPreferences['notifications']> = {};
    for (const k of keys) {
      if (typeof n[k] === 'boolean') {
        partial[k] = n[k];
      }
    }
    if (Object.keys(partial).length > 0) {
      patch.notifications = partial;
    }
  }

  if (b.theme === 'light' || b.theme === 'dark' || b.theme === 'system') {
    patch.theme = b.theme;
  }

  if (typeof b.language === 'string' && b.language.trim()) {
    patch.language = b.language.trim().slice(0, 16);
  }

  const preferences = patchUserPreferences(session.sub, patch);
  return NextResponse.json({ preferences });
}
