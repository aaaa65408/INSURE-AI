import { useEffect, type ReactNode } from 'react';
import { AuthSessionProvider, createAuthContainer } from '@features/auth';
import { ProductVersionPicker } from '@features/catalog';
import { CompareTrayProvider } from '@features/compare';
import { ActivityLogProvider } from '@features/dashboard';
import { FavoritesProvider } from '@features/favorites';
import { registerAndroidBackButton } from '@shared/platform/androidBackButton';
import { VersionPickerContext } from '@shared/ports/versionPicker';
import { PreferencesProvider } from '@shared/theme/PreferencesProvider';
import { ToastProvider } from '@shared/ui/Toast';

const authContainer = createAuthContainer();

/** Composition root: wires feature implementations into the shared ports. */
export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => registerAndroidBackButton(), []);

  return (
    <PreferencesProvider>
      <ToastProvider>
        <AuthSessionProvider container={authContainer}>
          <FavoritesProvider>
            <CompareTrayProvider>
              <ActivityLogProvider>
                <VersionPickerContext.Provider value={ProductVersionPicker}>{children}</VersionPickerContext.Provider>
              </ActivityLogProvider>
            </CompareTrayProvider>
          </FavoritesProvider>
        </AuthSessionProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}
