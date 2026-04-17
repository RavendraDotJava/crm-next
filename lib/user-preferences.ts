import type { UserPreferences } from './types';

export function defaultUserPreferences(): UserPreferences {
  return {
    notifications: {
      dealUpdates: true,
      taskReminders: true,
      contactChanges: true,
      teamActivity: true,
      weeklySummary: true,
    },
    theme: 'system',
    language: 'en',
  };
}

export function mergeUserPreferences(p: Partial<UserPreferences> | null | undefined): UserPreferences {
  const d = defaultUserPreferences();
  if (!p) return d;
  return {
    notifications: { ...d.notifications, ...p.notifications },
    theme: p.theme ?? d.theme,
    language: p.language ?? d.language,
  };
}
