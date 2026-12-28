import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@shared/hooks/useMediaQuery';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import {
  DEFAULT_PREFERENCES,
  PreferencesContext,
  resolveTheme,
  type FontScale,
  type Preferences,
  type ThemeMode,
} from '@shared/theme/preferences';

const STORAGE_KEY = 'preferences';
const THEME_COLOR = { light: '#F4F7FC', dark: '#0B1426' } as const;

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => ({
    ...DEFAULT_PREFERENCES,
    ...readJson<Partial<Preferences>>(STORAGE_KEY, {}),
  }));
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedTheme = resolveTheme(preferences.themeMode, systemPrefersDark);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.font = preferences.fontScale;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[resolvedTheme]);
  }, [resolvedTheme, preferences.fontScale]);

  const value = useMemo(() => {
    const update = (patch: Partial<Preferences>) =>
      setPreferences((current) => {
        const next = { ...current, ...patch };
        writeJson(STORAGE_KEY, next);
        return next;
      });
    return {
      ...preferences,
      resolvedTheme,
      setThemeMode: (themeMode: ThemeMode) => update({ themeMode }),
      setFontScale: (fontScale: FontScale) => update({ fontScale }),
    };
  }, [preferences, resolvedTheme]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
