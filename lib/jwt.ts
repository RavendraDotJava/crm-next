import { SignJWT, jwtVerify } from 'jose';
import type { AppRole } from './types';
import { normalizeRole } from './rbac';

function getSecretKey() {
  const s = process.env.AUTH_SECRET || 'dev-crm-auth-secret-change-in-production-min-32-chars';
  return new TextEncoder().encode(s);
}

export type SessionPayload = {
  sub: string;
  role: AppRole;
  email: string;
};

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const token = await new SignJWT({
    role: payload.role,
    email: payload.email,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
  return token;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ['HS256'] });
    const sub = payload.sub;
    if (!sub || typeof sub !== 'string') return null;
    const email = typeof payload.email === 'string' ? payload.email : '';
    const role = normalizeRole(typeof payload.role === 'string' ? payload.role : 'sales');
    return { sub, email, role };
  } catch {
    return null;
  }
}
