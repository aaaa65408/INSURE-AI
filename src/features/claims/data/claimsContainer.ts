import { LocalClaimDraftRepository } from '@features/claims/data/LocalClaimDraftRepository';
import { MockClaimAnalysisRepository } from '@features/claims/data/MockClaimAnalysisRepository';
import type { ClaimAnalysisRepository, ClaimDraft } from '@features/claims/domain/claimModels';
import { createStore } from '@shared/utils/createStore';

const drafts = new LocalClaimDraftRepository();

/** Swap for an API adapter when the claims analysis endpoint exists. */
export const claimAnalysis: ClaimAnalysisRepository = new MockClaimAnalysisRepository();

export const claimsStore = createStore<readonly ClaimDraft[]>(drafts.load(), (value) => drafts.save(value));
