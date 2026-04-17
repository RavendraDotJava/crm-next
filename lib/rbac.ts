import type { AppRole } from './types';

export type Resource = 'contacts' | 'deals' | 'tasks' | 'activities';

export type CrudAction = 'create' | 'read' | 'update' | 'delete';

const LEGACY_ROLE: Record<string, AppRole> = {
  'Sales Director': 'manager',
  'sales director': 'manager',
  admin: 'admin',
  manager: 'manager',
  sales: 'sales',
  viewer: 'viewer',
};

export function normalizeRole(raw: string): AppRole {
  const key = raw.trim();
  if (key === 'admin' || key === 'manager' || key === 'sales' || key === 'viewer') {
    return key;
  }
  return LEGACY_ROLE[key] ?? 'sales';
}

/** Permission matrix: role → resource → allowed actions */
const MATRIX: Record<AppRole, Record<Resource, CrudAction[]>> = {
  admin: {
    contacts: ['create', 'read', 'update', 'delete'],
    deals: ['create', 'read', 'update', 'delete'],
    tasks: ['create', 'read', 'update', 'delete'],
    activities: ['create', 'read', 'update', 'delete'],
  },
  manager: {
    contacts: ['create', 'read', 'update', 'delete'],
    deals: ['create', 'read', 'update', 'delete'],
    tasks: ['create', 'read', 'update', 'delete'],
    activities: ['create', 'read', 'update', 'delete'],
  },
  sales: {
    contacts: ['create', 'read', 'update', 'delete'],
    deals: ['create', 'read', 'update', 'delete'],
    tasks: ['create', 'read', 'update', 'delete'],
    activities: ['create', 'read', 'update', 'delete'],
  },
  viewer: {
    contacts: ['read'],
    deals: ['read'],
    tasks: ['read'],
    activities: ['read'],
  },
};

export function hasPermission(role: AppRole, resource: Resource, action: CrudAction): boolean {
  const allowed = MATRIX[role]?.[resource];
  return Boolean(allowed?.includes(action));
}

export function formatRoleLabel(role: AppRole): string {
  const labels: Record<AppRole, string> = {
    admin: 'Administrator',
    manager: 'Manager',
    sales: 'Sales',
    viewer: 'Viewer (read-only)',
  };
  return labels[role] ?? role;
}
