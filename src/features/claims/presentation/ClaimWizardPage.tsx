import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { patchDraft, stepBlocker } from '@features/claims/application/claimDrafts';
import { claimsStore } from '@features/claims/data/claimsContainer';
import { CLAIM_STEPS, type ClaimDraft } from '@features/claims/domain/claimModels';
import { StepClauses } from '@features/claims/presentation/steps/StepClauses';
import { StepDocuments } from '@features/claims/presentation/steps/StepDocuments';
import { StepFacts } from '@features/claims/presentation/steps/StepFacts';
import { StepProduct } from '@features/claims/presentation/steps/StepProduct';
import { StepResult } from '@features/claims/presentation/steps/StepResult';
import { routes } from '@shared/navigation/routes';
import { useActivityLog } from '@shared/ports/activityLog';
import { Button, ButtonLink } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { Stepper } from '@shared/ui/Pieces';
import { EmptyState } from '@shared/ui/States';
import { useStore } from '@shared/utils/createStore';
import '@features/claims/presentation/claims.css';

const LAST_STEP = CLAIM_STEPS.length;

/** 理賠分析: five steps; every change is saved so the analysis can be continued later. */
export function ClaimWizardPage() {
  const { caseId = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const activity = useActivityLog();
  const draft = useStore(claimsStore).find((item) => item.id === caseId);
  const [blocker, setBlocker] = useState<string | null>(null);

  useEffect(() => {
    if (!draft) return;
    activity.record({
      kind: 'claim',
      refId: draft.id,
      title: `理賠分析：${draft.facts.diagnosis || draft.title || '未命名案件'}`,
      company: draft.picked?.companyName,
      versionLabel: draft.picked?.versionLabel,
      tag: '理賠',
      route: routes.claim(draft.id),
    });
    // Recorded when the case is opened and when its name or diagnosis is settled.
  }, [draft?.id, draft?.step]);

  if (!draft) {
    return (
      <div className="page">
        <EmptyState
          icon="clipboard"
          title="找不到這筆理賠分析"
          text="紀錄可能已被刪除。"
          action={
            <ButtonLink variant="secondary" size="sm" to={routes.claims}>
              回到理賠分析紀錄
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const update = (patch: Partial<ClaimDraft>) => {
    setBlocker(null);
    claimsStore.set((drafts) =>
      drafts.map((item) => (item.id === draft.id ? patchDraft(item, patch, new Date().toISOString()) : item)),
    );
  };

  const goTo = (step: number) => {
    update({ step });
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    const reason = stepBlocker(draft, draft.step);
    if (reason) setBlocker(reason);
    else goTo(draft.step + 1);
  };

  const { step } = draft;

  return (
    <div className="page claim-wizard">
      <Stepper steps={CLAIM_STEPS} current={step} />
      <MockDataNote text="示範規則與示範條款，分析結果僅供流程參考" />

      {step === 1 && <StepProduct draft={draft} initialProductId={params.get('product') ?? undefined} onChange={update} />}
      {step === 2 && <StepFacts draft={draft} onChange={update} />}
      {step === 3 && <StepClauses draft={draft} onChange={update} />}
      {step === 4 && <StepDocuments draft={draft} onChange={update} />}
      {step === 5 && <StepResult draft={draft} onResult={(result) => update({ result })} />}

      {blocker && (
        <p className="field__error" role="alert">
          {blocker}
        </p>
      )}

      <div className="claim-nav">
        {step > 1 && (
          <Button variant="secondary" onClick={() => goTo(step - 1)}>
            {step === LAST_STEP ? '回上一步修改' : '上一步'}
          </Button>
        )}
        {step < LAST_STEP ? (
          <Button onClick={next}>{step === LAST_STEP - 1 ? '開始分析' : '下一步'}</Button>
        ) : (
          <Button onClick={() => navigate(routes.claims)}>完成，回到紀錄</Button>
        )}
      </div>
    </div>
  );
}
