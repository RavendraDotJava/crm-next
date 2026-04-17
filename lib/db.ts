import Database from 'better-sqlite3';
import { mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import type {
  Contact,
  Deal,
  Task,
  Activity,
  User,
  SalesChartRow,
  MonthlyPerformanceRow,
} from './types';
import { normalizeRole } from './rbac';
import { hashPassword, verifyPassword } from './password';
import { mergeUserPreferences, defaultUserPreferences } from './user-preferences';
import type { UserPreferences, UserPreferencesPatch } from './types';
import { MOCK_DATA } from './mock-data';

const dataDir = join(process.cwd(), 'data');
const dbPath = join(dataDir, 'crm.db');

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }
  if (!dbInstance) {
    dbInstance = new Database(dbPath);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');
    initSchema(dbInstance);
    migrateUsers(dbInstance);
    migrateLegacyUserEmails(dbInstance);
    migrateUserPreferencesTable(dbInstance);
    seedIfEmpty(dbInstance);
    ensureDemoUserAccounts(dbInstance);
    ensurePasswordHashes(dbInstance);
  }
  return dbInstance;
}

function migrateUsers(db: Database.Database) {
  const cols = db.prepare('PRAGMA table_info(users)').all() as { name: string }[];
  if (!cols.some((c) => c.name === 'password_hash')) {
    db.exec('ALTER TABLE users ADD COLUMN password_hash TEXT');
  }
}

/** Align older seed data with current demo accounts so login emails match the UI. */
function migrateLegacyUserEmails(db: Database.Database) {
  db.prepare(
    `UPDATE users SET email = 'alex@example.com' WHERE email = 'alex.rivera@company.com'`
  ).run();
  db.prepare(`UPDATE users SET role = 'sales' WHERE role = 'Sales Director'`).run();
}

function migrateUserPreferencesTable(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_preferences (
      user_id TEXT PRIMARY KEY,
      json TEXT NOT NULL DEFAULT '{}',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

function ensurePasswordHashes(db: Database.Database) {
  const fallback = hashPassword('Demo123!');
  db.prepare(
    `UPDATE users SET password_hash = ? WHERE password_hash IS NULL OR password_hash = ''`
  ).run(fallback);
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar TEXT,
      password_hash TEXT
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('lead', 'active', 'inactive')),
      avatar TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS deals (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      value INTEGER NOT NULL,
      probability INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('discovery', 'negotiation', 'closing')),
      contact_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      due_date TEXT NOT NULL,
      FOREIGN KEY (contact_id) REFERENCES contacts(id)
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      priority TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
      status TEXT NOT NULL CHECK (status IN ('pending', 'in-progress', 'completed')),
      due_date TEXT NOT NULL,
      assigned_to TEXT NOT NULL,
      related_deal_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (related_deal_id) REFERENCES deals(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK (type IN ('move', 'campaign', 'task', 'opportunity')),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_avatar TEXT,
      timestamp TEXT NOT NULL,
      action_url TEXT
    );

    CREATE TABLE IF NOT EXISTS sales_chart_points (
      sort_order INTEGER PRIMARY KEY,
      month_label TEXT NOT NULL,
      direct INTEGER NOT NULL,
      partner INTEGER NOT NULL
    );
  `);
}

/** Canonical demo accounts — also used when repairing older DBs that only had one user. */
const DEMO_ACCOUNTS = [
  { id: 'user-admin', name: 'Admin User', email: 'admin@example.com', role: 'admin' },
  { id: 'user-manager', name: 'Morgan Lee', email: 'manager@example.com', role: 'manager' },
  { id: 'user-1', name: 'Alex Rivera', email: 'alex@example.com', role: 'sales' },
  { id: 'user-viewer', name: 'Jamie Read', email: 'viewer@example.com', role: 'viewer' },
] as const;

/**
 * Older databases may have been created when `seedIfEmpty` inserted only one user (or partial data).
 * Then `seedIfEmpty` skips forever because COUNT(users) > 0, so admin/manager/viewer never appear.
 * This migration inserts any missing demo rows by id; skips if that email is already used (e.g. legacy Alex row).
 */
function ensureDemoUserAccounts(db: Database.Database) {
  const demoHash = hashPassword('Demo123!');
  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, role, avatar, password_hash) VALUES (@id, @name, @email, @role, @avatar, @password_hash)`
  );
  for (const u of DEMO_ACCOUNTS) {
    const hasId = db.prepare('SELECT 1 FROM users WHERE id = ?').get(u.id);
    if (hasId) continue;
    const emailNorm = u.email.trim().toLowerCase();
    const emailTaken = db
      .prepare('SELECT 1 FROM users WHERE lower(trim(email)) = ?')
      .get(emailNorm);
    if (emailTaken) continue;
    insertUser.run({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: null,
      password_hash: demoHash,
    });
  }
}

function seedIfEmpty(db: Database.Database) {
  const n = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (n.c > 0) return;

  const demoHash = hashPassword('Demo123!');
  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, role, avatar, password_hash) VALUES (@id, @name, @email, @role, @avatar, @password_hash)`
  );
  for (const u of DEMO_ACCOUNTS) {
    insertUser.run({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: null,
      password_hash: demoHash,
    });
  }

  const insertContact = db.prepare(
    `INSERT INTO contacts (id, name, email, phone, company, status, avatar, created_at)
     VALUES (@id, @name, @email, @phone, @company, @status, @avatar, @created_at)`
  );
  for (const c of MOCK_DATA.contacts) {
    insertContact.run({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      company: c.company,
      status: c.status,
      avatar: c.avatar ?? null,
      created_at: c.createdAt.toISOString(),
    });
  }

  const insertDeal = db.prepare(
    `INSERT INTO deals (id, title, company, value, probability, status, contact_id, created_at, due_date)
     VALUES (@id, @title, @company, @value, @probability, @status, @contact_id, @created_at, @due_date)`
  );
  for (const d of MOCK_DATA.deals) {
    insertDeal.run({
      id: d.id,
      title: d.title,
      company: d.company,
      value: d.value,
      probability: d.probability,
      status: d.status,
      contact_id: d.contactId,
      created_at: d.createdAt.toISOString(),
      due_date: d.dueDate.toISOString(),
    });
  }

  const insertTask = db.prepare(
    `INSERT INTO tasks (id, title, description, priority, status, due_date, assigned_to, related_deal_id, created_at)
     VALUES (@id, @title, @description, @priority, @status, @due_date, @assigned_to, @related_deal_id, @created_at)`
  );
  for (const t of MOCK_DATA.tasks) {
    insertTask.run({
      id: t.id,
      title: t.title,
      description: t.description,
      priority: t.priority,
      status: t.status,
      due_date: t.dueDate.toISOString(),
      assigned_to: t.assignedTo,
      related_deal_id: t.relatedDealId ?? null,
      created_at: t.createdAt.toISOString(),
    });
  }

  const insertActivity = db.prepare(
    `INSERT INTO activities (id, type, title, description, user_name, user_avatar, timestamp, action_url)
     VALUES (@id, @type, @title, @description, @user_name, @user_avatar, @timestamp, @action_url)`
  );
  for (const a of MOCK_DATA.activities) {
    insertActivity.run({
      id: a.id,
      type: a.type,
      title: a.title,
      description: a.description,
      user_name: a.user.name,
      user_avatar: a.user.avatar ?? null,
      timestamp: a.timestamp.toISOString(),
      action_url: a.actionUrl ?? null,
    });
  }

  const chart = [
    { month: 'Jan', Direct: 4000, Partner: 2400 },
    { month: 'Feb', Direct: 3000, Partner: 1398 },
    { month: 'Mar', Direct: 2000, Partner: 9800 },
    { month: 'Apr', Direct: 2780, Partner: 3908 },
    { month: 'May', Direct: 1890, Partner: 4800 },
    { month: 'Jun', Direct: 2390, Partner: 3800 },
    { month: 'Jul', Direct: 3490, Partner: 4300 },
  ];
  const insertChart = db.prepare(
    `INSERT INTO sales_chart_points (sort_order, month_label, direct, partner) VALUES (?, ?, ?, ?)`
  );
  chart.forEach((row, i) => {
    insertChart.run(i, row.month, row.Direct, row.Partner);
  });
}

function rowToContact(r: {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: string;
  avatar: string | null;
  created_at: string;
}): Contact {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    company: r.company,
    status: r.status as Contact['status'],
    avatar: r.avatar ?? undefined,
    createdAt: new Date(r.created_at),
  };
}

function rowToDeal(r: {
  id: string;
  title: string;
  company: string;
  value: number;
  probability: number;
  status: string;
  contact_id: string;
  created_at: string;
  due_date: string;
}): Deal {
  return {
    id: r.id,
    title: r.title,
    company: r.company,
    value: r.value,
    probability: r.probability,
    status: r.status as Deal['status'],
    contactId: r.contact_id,
    createdAt: new Date(r.created_at),
    dueDate: new Date(r.due_date),
  };
}

function rowToTask(r: {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  due_date: string;
  assigned_to: string;
  related_deal_id: string | null;
  created_at: string;
}): Task {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    priority: r.priority as Task['priority'],
    status: r.status as Task['status'],
    dueDate: new Date(r.due_date),
    assignedTo: r.assigned_to,
    relatedDealId: r.related_deal_id ?? undefined,
    createdAt: new Date(r.created_at),
  };
}

function rowToActivity(r: {
  id: string;
  type: string;
  title: string;
  description: string;
  user_name: string;
  user_avatar: string | null;
  timestamp: string;
  action_url: string | null;
}): Activity {
  return {
    id: r.id,
    type: r.type as Activity['type'],
    title: r.title,
    description: r.description,
    user: { name: r.user_name, avatar: r.user_avatar ?? undefined },
    timestamp: new Date(r.timestamp),
    actionUrl: r.action_url ?? undefined,
  };
}

function rowToUser(r: {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
}): User {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    role: normalizeRole(r.role),
    avatar: r.avatar ?? undefined,
  };
}

export function listUsers(): User[] {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT id, name, email, role, avatar FROM users ORDER BY name COLLATE NOCASE ASC'
    )
    .all() as {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar: string | null;
  }[];
  return rows.map((r) => rowToUser(r));
}

export function updateUserName(userId: string, name: string): User | null {
  const db = getDb();
  const trimmed = name.trim();
  if (!trimmed) return null;
  const r = db.prepare('UPDATE users SET name = ? WHERE id = ?').run(trimmed, userId);
  if (r.changes === 0) return null;
  return getUserById(userId);
}

export type ChangePasswordResult = { ok: true } | { ok: false; error: string };

export function changePasswordForUser(
  userId: string,
  currentPlain: string,
  newPlain: string
): ChangePasswordResult {
  if (newPlain.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters' };
  }
  const db = getDb();
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as
    | { password_hash: string | null }
    | undefined;
  if (!row?.password_hash) return { ok: false, error: 'Account not found' };
  if (!verifyPassword(currentPlain, row.password_hash)) {
    return { ok: false, error: 'Current password is incorrect' };
  }
  const newHash = hashPassword(newPlain);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, userId);
  return { ok: true };
}

export function getUserPreferences(userId: string): UserPreferences {
  const db = getDb();
  const row = db.prepare('SELECT json FROM user_preferences WHERE user_id = ?').get(userId) as
    | { json: string }
    | undefined;
  if (!row?.json || row.json === '{}') return defaultUserPreferences();
  try {
    const parsed = JSON.parse(row.json) as Partial<UserPreferences>;
    return mergeUserPreferences(parsed);
  } catch {
    return defaultUserPreferences();
  }
}

export function saveUserPreferences(userId: string, prefs: UserPreferences): void {
  const db = getDb();
  const json = JSON.stringify(prefs);
  db.prepare(
    `INSERT INTO user_preferences (user_id, json) VALUES (?, ?)
     ON CONFLICT(user_id) DO UPDATE SET json = excluded.json`
  ).run(userId, json);
}

export function patchUserPreferences(userId: string, patch: UserPreferencesPatch): UserPreferences {
  const current = getUserPreferences(userId);
  const next: UserPreferences = {
    notifications: {
      ...current.notifications,
      ...patch.notifications,
    },
    theme: patch.theme ?? current.theme,
    language: patch.language ?? current.language,
  };
  saveUserPreferences(userId, next);
  return next;
}

export function getUserById(id: string): User | null {
  const db = getDb();
  const r = db.prepare('SELECT id, name, email, role, avatar FROM users WHERE id = ?').get(id) as
    | {
        id: string;
        name: string;
        email: string;
        role: string;
        avatar: string | null;
      }
    | undefined;
  if (!r) return null;
  return rowToUser(r);
}

export function getUserAuthByEmail(
  email: string
): { user: User; passwordHash: string } | null {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const r = db
    .prepare(
      'SELECT id, name, email, role, avatar, password_hash FROM users WHERE lower(trim(email)) = ?'
    )
    .get(normalized) as
    | {
        id: string;
        name: string;
        email: string;
        role: string;
        avatar: string | null;
        password_hash: string | null;
      }
    | undefined;
  if (!r?.password_hash) return null;
  return { user: rowToUser(r), passwordHash: r.password_hash };
}

export function listContacts(): Contact[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all() as Parameters<
    typeof rowToContact
  >[0][];
  return rows.map((row) => rowToContact(row));
}

export function createContact(input: Omit<Contact, 'id' | 'createdAt'>): Contact {
  const db = getDb();
  const id = `contact-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO contacts (id, name, email, phone, company, status, avatar, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.name,
    input.email,
    input.phone,
    input.company,
    input.status,
    input.avatar ?? null,
    createdAt
  );
  return rowToContact(
    db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Parameters<typeof rowToContact>[0]
  );
}

export function updateContact(id: string, patch: Partial<Contact>): Contact | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as
    | Parameters<typeof rowToContact>[0]
    | undefined;
  if (!existing) return null;
  const merged = rowToContact(existing);
  const next = { ...merged, ...patch, id: merged.id };
  db.prepare(
    `UPDATE contacts SET name = ?, email = ?, phone = ?, company = ?, status = ?, avatar = ?
     WHERE id = ?`
  ).run(
    next.name,
    next.email,
    next.phone,
    next.company,
    next.status,
    next.avatar ?? null,
    id
  );
  return rowToContact(db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Parameters<typeof rowToContact>[0]);
}

export function countDealsForContact(contactId: string): number {
  const db = getDb();
  const r = db.prepare('SELECT COUNT(*) as c FROM deals WHERE contact_id = ?').get(contactId) as {
    c: number;
  };
  return r.c;
}

export function deleteContact(id: string): boolean {
  const db = getDb();
  const r = db.prepare('DELETE FROM contacts WHERE id = ?').run(id);
  return r.changes > 0;
}

export function listDeals(): Deal[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM deals ORDER BY created_at DESC').all() as Parameters<
    typeof rowToDeal
  >[0][];
  return rows.map((row) => rowToDeal(row));
}

export function createDeal(
  input: Omit<Deal, 'id' | 'createdAt'>,
  options?: { actorUserId?: string }
): Deal {
  const db = getDb();
  const id = `deal-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO deals (id, title, company, value, probability, status, contact_id, created_at, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.title,
    input.company,
    input.value,
    input.probability,
    input.status,
    input.contactId,
    createdAt,
    input.dueDate.toISOString()
  );

  const actorName =
    options?.actorUserId != null
      ? getUserById(options.actorUserId)?.name ?? 'System'
      : 'System';
  const actId = `activity-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  db.prepare(
    `INSERT INTO activities (id, type, title, description, user_name, user_avatar, timestamp, action_url)
     VALUES (?, 'opportunity', ?, ?, ?, NULL, ?, NULL)`
  ).run(
    actId,
    `New opportunity: ${input.title}`,
    `Added ${input.title} for ${input.company}`,
    actorName,
    new Date().toISOString()
  );

  return rowToDeal(db.prepare('SELECT * FROM deals WHERE id = ?').get(id) as Parameters<typeof rowToDeal>[0]);
}

export function updateDeal(id: string, patch: Partial<Deal>): Deal | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM deals WHERE id = ?').get(id) as
    | Parameters<typeof rowToDeal>[0]
    | undefined;
  if (!existing) return null;
  const merged = rowToDeal(existing);
  const next = { ...merged, ...patch, id: merged.id };
  db.prepare(
    `UPDATE deals SET title = ?, company = ?, value = ?, probability = ?, status = ?, contact_id = ?, due_date = ?
     WHERE id = ?`
  ).run(
    next.title,
    next.company,
    next.value,
    next.probability,
    next.status,
    next.contactId,
    next.dueDate.toISOString(),
    id
  );
  return rowToDeal(db.prepare('SELECT * FROM deals WHERE id = ?').get(id) as Parameters<typeof rowToDeal>[0]);
}

export function deleteDeal(id: string): boolean {
  const db = getDb();
  db.prepare('UPDATE tasks SET related_deal_id = NULL WHERE related_deal_id = ?').run(id);
  const r = db.prepare('DELETE FROM deals WHERE id = ?').run(id);
  return r.changes > 0;
}

export function listTasks(): Task[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM tasks ORDER BY due_date ASC').all() as Parameters<
    typeof rowToTask
  >[0][];
  return rows.map((row) => rowToTask(row));
}

export function createTask(input: Omit<Task, 'id' | 'createdAt'>): Task {
  const db = getDb();
  const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO tasks (id, title, description, priority, status, due_date, assigned_to, related_deal_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.title,
    input.description,
    input.priority,
    input.status,
    input.dueDate.toISOString(),
    input.assignedTo,
    input.relatedDealId ?? null,
    createdAt
  );
  return rowToTask(db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Parameters<typeof rowToTask>[0]);
}

export function updateTask(id: string, patch: Partial<Task>): Task | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as
    | Parameters<typeof rowToTask>[0]
    | undefined;
  if (!existing) return null;
  const merged = rowToTask(existing);
  const next = { ...merged, ...patch, id: merged.id };
  db.prepare(
    `UPDATE tasks SET title = ?, description = ?, priority = ?, status = ?, due_date = ?, assigned_to = ?, related_deal_id = ?
     WHERE id = ?`
  ).run(
    next.title,
    next.description,
    next.priority,
    next.status,
    next.dueDate.toISOString(),
    next.assignedTo,
    next.relatedDealId ?? null,
    id
  );
  return rowToTask(db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Parameters<typeof rowToTask>[0]);
}

export function deleteTask(id: string): boolean {
  const db = getDb();
  const r = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return r.changes > 0;
}

export function listActivities(): Activity[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM activities ORDER BY timestamp DESC')
    .all() as Parameters<typeof rowToActivity>[0][];
  return rows.map((row) => rowToActivity(row));
}

export function createActivity(
  input: Omit<Activity, 'id' | 'timestamp'>,
  timestamp = new Date()
): Activity {
  const db = getDb();
  const id = `activity-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  db.prepare(
    `INSERT INTO activities (id, type, title, description, user_name, user_avatar, timestamp, action_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.type,
    input.title,
    input.description,
    input.user.name,
    input.user.avatar ?? null,
    timestamp.toISOString(),
    input.actionUrl ?? null
  );
  return rowToActivity(
    db.prepare('SELECT * FROM activities WHERE id = ?').get(id) as Parameters<typeof rowToActivity>[0]
  );
}

export function updateActivity(
  id: string,
  patch: Partial<Pick<Activity, 'type' | 'title' | 'description'>>
): Activity | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM activities WHERE id = ?').get(id) as
    | Parameters<typeof rowToActivity>[0]
    | undefined;
  if (!existing) return null;
  const cur = rowToActivity(existing);
  const next = {
    type: patch.type ?? cur.type,
    title: patch.title ?? cur.title,
    description: patch.description ?? cur.description,
  };
  db.prepare(
    `UPDATE activities SET type = ?, title = ?, description = ? WHERE id = ?`
  ).run(next.type, next.title, next.description, id);
  return rowToActivity(db.prepare('SELECT * FROM activities WHERE id = ?').get(id) as Parameters<typeof rowToActivity>[0]);
}

export function deleteActivity(id: string): boolean {
  const db = getDb();
  const r = db.prepare('DELETE FROM activities WHERE id = ?').run(id);
  return r.changes > 0;
}

export function getSalesChartData(): SalesChartRow[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT month_label, direct, partner FROM sales_chart_points ORDER BY sort_order ASC')
    .all() as { month_label: string; direct: number; partner: number }[];
  return rows.map((r) => ({
    month: r.month_label,
    Direct: r.direct,
    Partner: r.partner,
  }));
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getMonthlyPerformance(): MonthlyPerformanceRow[] {
  const db = getDb();
  const now = new Date();
  const result: MonthlyPerformanceRow[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const label = MONTH_SHORT[m];
    const start = new Date(y, m, 1).toISOString();
    const end = new Date(y, m + 1, 0, 23, 59, 59, 999).toISOString();
    const agg = db
      .prepare(
        `SELECT COALESCE(SUM(value), 0) as revenue, COUNT(*) as cnt FROM deals
         WHERE created_at >= ? AND created_at <= ?`
      )
      .get(start, end) as { revenue: number; cnt: number };
    result.push({ month: label, revenue: agg.revenue, deals: agg.cnt });
  }
  return result;
}

export function getBootstrapPayload(userId: string) {
  const user = getUserById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  return {
    currentUser: user,
    preferences: getUserPreferences(userId),
    team: listUsers(),
    contacts: listContacts(),
    deals: listDeals(),
    tasks: listTasks(),
    activities: listActivities(),
    salesChart: getSalesChartData(),
    monthlyPerformance: getMonthlyPerformance(),
  };
}
