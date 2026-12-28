import { claimAnalysis } from '@features/claims/data/claimsContainer';
import type { ClaimAnalysisResult, ClaimDraft } from '@features/claims/domain/claimModels';
import { ClaimResultView } from '@features/claims/presentation/ClaimResultView';
import { useAsync } from '@shared/hooks/useAsync';
import { AsyncView } from '@shared/ui/States';

interface StepProps {
  draft: ClaimDraft;
  onResult(result: ClaimAnalysisResult): void;
}

/** Step 5: runs the analysis once and keeps the result with the record. */
export function StepResult({ draft, onResult }: StepProps) {
  const analysis = useAsync(
    async (signal) => {
      if (!draft.picked) throw new Error('CLAIM_VERSION_REQUIRED');
      const conditions = await claimAnalysis.loadConditions(draft.picked, signal);
      if (draft.result) return { result: draft.result, conditions };
      const result = await claimAnalysis.analyze(draft, signal);
      onResult(result);
      return { result, conditions };
    },
    [draft.id],
  );

  return (
    <AsyncView state={analysis.state} onRetry={analysis.reload} loadingLabel="正在分析理賠條件…" loadingRows={4}>
      {({ result, conditions }) => (
        <ClaimResultView
          result={draft.result ?? result}
          conditions={conditions}
          productName={draft.picked?.productName ?? ''}
          versionLabel={draft.picked?.versionLabel ?? ''}
        />
      )}
    </AsyncView>
  );
}
