import type { RecentItem, RecentsRepository } from '@features/dashboard/domain/RecentItem';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { routes } from '@shared/navigation/routes';

const KEY = 'recents';
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const DAY = 24 * 60;

/** Sample history shown on first launch so the home screen is not empty. */
const seed = (): RecentItem[] => [
  { kind: 'product', refId: 'prd-anxin-med', title: '安心久久住院醫療', company: '國泰和人壽', versionLabel: 'v3.2', tag: '醫療', route: routes.product('prd-anxin-med'), at: minutesAgo(18) },
  { kind: 'product', refId: 'prd-shouhu-ci', title: '守護一生重大傷病', company: '新光安泰人壽', versionLabel: 'v2.0', tag: '重疾', route: routes.product('prd-shouhu-ci'), at: minutesAgo(95) },
  { kind: 'product', refId: 'prd-lehuo-reimb', title: '樂活實支實付附約', company: '富達康人壽', versionLabel: 'v1.4', tag: '實支', route: routes.product('prd-lehuo-reimb'), at: minutesAgo(DAY + 60) },
  { kind: 'product', refId: 'prd-qinghao-cancer', title: '晴好癌症終身險', company: '遠和人壽', versionLabel: 'v4.1', tag: '癌症', route: routes.product('prd-qinghao-cancer'), at: minutesAgo(DAY + 240) },
  { kind: 'product', refId: 'prd-pingan-acc', title: '平安意外傷害險', company: '國泰和人壽', versionLabel: 'v2.3', tag: '意外', route: routes.product('prd-pingan-acc'), at: minutesAgo(6 * DAY) },
];

export class LocalRecentsRepository implements RecentsRepository {
  load(): RecentItem[] {
    const stored = readJson<RecentItem[] | null>(KEY, null);
    if (stored) return stored;
    const initial = seed();
    writeJson(KEY, initial);
    return initial;
  }

  save(items: readonly RecentItem[]): void {
    writeJson(KEY, items);
  }
}
