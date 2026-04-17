import type {
  Contact,
  Deal,
  Task,
  Activity,
  User,
  SalesChartRow,
  MonthlyPerformanceRow,
  UserPreferences,
  UserPreferencesPatch,
} from './types';

export type BootstrapPayload = {
  currentUser: User;
  preferences: UserPreferences;
  team: User[];
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  activities: Activity[];
  salesChart: SalesChartRow[];
  monthlyPerformance: MonthlyPerformanceRow[];
};

export function reviveBootstrap(raw: BootstrapPayload): BootstrapPayload {
  return {
    currentUser: raw.currentUser,
    preferences: raw.preferences,
    team: raw.team,
    contacts: raw.contacts.map((c) => ({
      ...c,
      createdAt: new Date(String(c.createdAt)),
    })),
    deals: raw.deals.map((d) => ({
      ...d,
      createdAt: new Date(String(d.createdAt)),
      dueDate: new Date(String(d.dueDate)),
    })),
    tasks: raw.tasks.map((t) => ({
      ...t,
      dueDate: new Date(String(t.dueDate)),
      createdAt: new Date(String(t.createdAt)),
    })),
    activities: raw.activities.map((a) => ({
      ...a,
      timestamp: new Date(String(a.timestamp)),
    })),
    salesChart: raw.salesChart,
    monthlyPerformance: raw.monthlyPerformance,
  };
}

async function crmFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, { ...init, credentials: 'include' });
  if (res.status === 401 && typeof window !== 'undefined') {
    const url = typeof input === 'string' ? input : input.toString();
    if (!url.includes('/api/auth/login')) {
      window.location.href = '/login';
    }
  }
  return res;
}

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    let message = text || res.statusText;
    try {
      const j = JSON.parse(text) as { error?: string };
      if (typeof j?.error === 'string') message = j.error;
    } catch {
      /* use raw text */
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function fetchBootstrap(): Promise<BootstrapPayload> {
  const res = await crmFetch('/api/bootstrap', { cache: 'no-store' });
  const raw = await parseJson<BootstrapPayload>(res);
  return reviveBootstrap(raw);
}

export async function createContactApi(
  body: Omit<Contact, 'id' | 'createdAt'>
): Promise<void> {
  const res = await crmFetch('/api/contacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  await parseJson(res);
}

export async function createDealApi(body: Omit<Deal, 'id' | 'createdAt'>): Promise<void> {
  const res = await crmFetch('/api/deals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  await parseJson(res);
}

export async function createTaskApi(body: Omit<Task, 'id' | 'createdAt'>): Promise<void> {
  const res = await crmFetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  await parseJson(res);
}

export async function updateContactApi(id: string, patch: Partial<Contact>): Promise<void> {
  const res = await crmFetch(`/api/contacts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  await parseJson(res);
}

export async function updateDealApi(id: string, patch: Partial<Deal>): Promise<void> {
  const res = await crmFetch(`/api/deals/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  await parseJson(res);
}

export async function updateTaskApi(id: string, patch: Partial<Task>): Promise<void> {
  const res = await crmFetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  await parseJson(res);
}

export async function deleteContactApi(id: string): Promise<void> {
  const res = await crmFetch(`/api/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' });
  await parseJson(res);
}

export async function deleteDealApi(id: string): Promise<void> {
  const res = await crmFetch(`/api/deals/${encodeURIComponent(id)}`, { method: 'DELETE' });
  await parseJson(res);
}

export async function deleteTaskApi(id: string): Promise<void> {
  const res = await crmFetch(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
  await parseJson(res);
}

export async function createActivityApi(
  body: Omit<Activity, 'id' | 'timestamp'>
): Promise<void> {
  const res = await crmFetch('/api/activities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  await parseJson(res);
}

export async function updateActivityApi(
  id: string,
  patch: Partial<Pick<Activity, 'type' | 'title' | 'description'>>
): Promise<void> {
  const res = await crmFetch(`/api/activities/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  await parseJson(res);
}

export async function deleteActivityApi(id: string): Promise<void> {
  const res = await crmFetch(`/api/activities/${encodeURIComponent(id)}`, { method: 'DELETE' });
  await parseJson(res);
}

export async function logoutApi(): Promise<void> {
  await crmFetch('/api/auth/logout', { method: 'POST' });
}

export async function patchMeApi(name: string): Promise<User> {
  const res = await crmFetch('/api/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  const data = await parseJson<{ user: User }>(res);
  return data.user;
}

export async function patchPreferencesApi(patch: UserPreferencesPatch): Promise<UserPreferences> {
  const res = await crmFetch('/api/me/preferences', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ preferences: UserPreferences }>(res);
  return data.preferences;
}

export async function changePasswordApi(currentPassword: string, newPassword: string): Promise<void> {
  const res = await crmFetch('/api/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  await parseJson(res);
}
