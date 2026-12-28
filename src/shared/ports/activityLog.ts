import { createContext, useContext } from 'react';

export type ActivityKind = 'product' | 'clause' | 'claim' | 'regulation' | 'medical';

export interface ActivityEntry {
  readonly kind: ActivityKind;
  readonly refId: string;
  readonly title: string;
  readonly company?: string;
  readonly versionLabel?: string;
  readonly tag?: string;
  readonly route: string;
}

export interface ActivityLogPort {
  record(entry: ActivityEntry): void;
}

export const ActivityLogContext = createContext<ActivityLogPort>({ record: () => undefined });

export const useActivityLog = (): ActivityLogPort => useContext(ActivityLogContext);
