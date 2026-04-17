'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import type { UserPreferences } from '@/lib/types';

/** Applies saved CRM appearance preference to next-themes after bootstrap or save. */
export function PreferencesThemeSync({ theme }: { theme: UserPreferences['theme'] }) {
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(theme);
  }, [theme, setTheme]);

  return null;
}
