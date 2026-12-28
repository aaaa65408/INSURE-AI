import { Link } from 'react-router-dom';
import { inProgress, summarizeDraft } from '@features/claims/application/claimDrafts';
import { claimsStore } from '@features/claims/data/claimsContainer';
import { CLAIM_STEPS } from '@features/claims/domain/claimModels';
import { routes } from '@shared/navigation/routes';
import { ProgressBar } from '@shared/ui/Pieces';
import { Tag } from '@shared/ui/Tag';
import { useStore } from '@shared/utils/createStore';
import '@features/claims/presentation/claims.css';

/** Home card: unfinished analyses with step progress and a status tag. */
export function ClaimsInProgress({ limit = 2 }: { limit?: number }) {
  const drafts = inProgress(useStore(claimsStore)).slice(0, limit);

  if (drafts.length === 0) {
    return (
      <p className="muted small">
        目前沒有進行中的分析。{' '}
        <Link to={routes.claimNew()} style={{ color: 'var(--brand)', fontWeight: 500 }}>
          新增理賠分析
        </Link>
      </p>
    );
  }

  return (
    <ul className="stack stack--sm">
      {drafts.map((draft) => {
        const summary = summarizeDraft(draft);
        return (
          <li key={draft.id}>
            <Link className="claim-progress" to={routes.claim(draft.id)}>
              <span className="claim-progress__head">
                <b>{draft.title || '未命名案件'}</b>
                <Tag tone={summary.tone}>{summary.label}</Tag>
              </span>
              <span className="claim-progress__hint">{summary.hint}</span>
              <span className="claim-progress__step">
                <span className="muted">步驟</span>
                <b>
                  {draft.step}/{CLAIM_STEPS.length}
                </b>
              </span>
              <ProgressBar value={draft.step} max={CLAIM_STEPS.length} label={`${draft.title}的步驟進度`} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
