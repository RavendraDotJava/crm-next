import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('crm_session', '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}
