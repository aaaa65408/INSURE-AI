import type { ClaimDraft, ClaimDraftRepository } from '@features/claims/domain/claimModels';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';

const KEY = 'claim-drafts';

/** One sample analysis in progress so the home screen and the list are not empty on first launch. */
const seed = (): ClaimDraft[] => [
  {
    id: 'claim-seed-1',
    title: '林美玲・住院手術理賠',
    step: 3,
    picked: {
      productId: 'prd-anxin-med',
      productName: '安心久久住院醫療',
      companyName: '國泰和人壽',
      versionId: 'prd-anxin-med-v3.2',
      versionLabel: 'v3.2',
      dateBasis: 'contract_start',
      date: '2023-05-10',
    },
    facts: {
      claimType: 'surgery',
      diagnosis: '急性闌尾炎',
      eventDate: '2026-03-12',
      contractStartDate: '2023-05-10',
      hospitalDays: 4,
      hadSurgery: 'yes',
      preExisting: 'no',
    },
    selectedConditionKeys: ['waiting', 'hospital', 'surgery', 'exclusion', 'documents'],
    documents: [],
    result: null,
    updatedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
  },
];

export class LocalClaimDraftRepository implements ClaimDraftRepository {
  load(): ClaimDraft[] {
    const stored = readJson<ClaimDraft[] | null>(KEY, null);
    if (stored) return stored;
    const initial = seed();
    writeJson(KEY, initial);
    return initial;
  }

  save(drafts: readonly ClaimDraft[]): void {
    writeJson(KEY, drafts);
  }
}
