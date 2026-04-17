import { NextRequest, NextResponse } from 'next/server';
import { getUserAuthByEmail } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { signSessionToken } from '@/lib/jwt';
import { normalizeRole } from '@/lib/rbac';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email ?? '').trim();
    const password = String(body.password ?? '');
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const row = getUserAuthByEmail(email);
    if (!row || !verifyPassword(password, row.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const role = normalizeRole(row.user.role);
    const token = await signSessionToken({
      sub: row.user.id,
      email: row.user.email,
      role,
    });

    const res = NextResponse.json({ ok: true, user: { ...row.user, role } });
    res.cookies.set('crm_session', token, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
