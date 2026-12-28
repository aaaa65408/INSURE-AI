import { createContext, useContext } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type FontScale = 'sm' | 'md' | 'lg' | 'xl';

export interface Preferences {
  readonly themeMode: ThemeMode;
  readonly fontScale: FontScale;
}

export const DEFAULT_PREFERENCES: Preferences = { themeMode: 'system', fontScale: 'md' };

export const THEME_LABEL: Record<ThemeMode, string> = { light: '淺色', dark: '深色', system: '跟隨系統' };
export const FONT_LABEL: Record<FontScale, string> = { sm: '小', md: '標準', lg: '大', xl: '特大' };

export interface PreferencesValue extends Preferences {
  readonly resolvedTheme: 'light' | 'dark';
  setThemeMode(mode: ThemeMode): void;
  setFontScale(scale: FontScale): void;
}

export const PreferencesContext = createContext<PreferencesValue>({
  ...DEFAULT_PREFERENCES,
  resolvedTheme: 'light',
  setThemeMode: () => undefined,
  setFontScale: () => undefined,
});

export const usePreferences = (): PreferencesValue => useContext(PreferencesContext);

export function resolveTheme(mode: ThemeMode, systemPrefersDark: boolean): 'light' | 'dark' {
  if (mode === 'system') return systemPrefersDark ? 'dark' : 'light';
  return mode;
}
