import { useMemo, type ReactNode } from 'react';
import { recordRecent } from '@features/dashboard/application/recents';
import { recentsStore } from '@features/dashboard/data/recentsStore';
import { ActivityLogContext, type ActivityLogPort } from '@shared/ports/activityLog';

/** Lets every feature report "the user looked at this" for the home screen's recent list. */
export function ActivityLogProvider({ children }: { children: ReactNode }) {
  const port = useMemo<ActivityLogPort>(
    () => ({
      record: (entry) => recentsStore.set((items) => recordRecent(items, entry, new Date().toISOString())),
    }),
    [],
  );
  return <ActivityLogContext.Provider value={port}>{children}</ActivityLogContext.Provider>;
}
