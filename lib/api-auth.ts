import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken } from './jwt';
import { hasPermission, type Resource, type CrudAction } from './rbac';
import type { SessionPayload } from './jwt';

export async function requireSessionOnly(
  req: NextRequest
): Promise<SessionPayload | NextResponse> {
  const token = req.cookies.get('crm_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = await verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return session;
}

export async function requireAuth(
  req: NextRequest,
  resource: Resource,
  action: CrudAction
): Promise<SessionPayload | NextResponse> {
  const token = req.cookies.get('crm_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const session = await verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!hasPermission(session.role, resource, action)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return session;
}
