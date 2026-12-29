import { Link } from 'react-router-dom';
import { summarizeDraft } from '@features/claims/application/claimDrafts';
import { claimsStore } from '@features/claims/data/claimsContainer';
import { CLAIM_STEPS } from '@features/claims/domain/claimModels';
import { routes } from '@shared/navigation/routes';
import { ButtonLink, IconButton } from '@shared/ui/Button';
import { DisclaimerBar, MockDataNote } from '@shared/ui/Content';
import { EmptyState } from '@shared/ui/States';
import { Tag } from '@shared/ui/Tag';
import { useToast } from '@shared/ui/Toast';
import { useStore } from '@shared/utils/createStore';
import { formatRecentTime } from '@shared/utils/format';
import '@features/claims/presentation/claims.css';

/** 理賠分析紀錄: continue an unfinished analysis or start a new one. */
export function ClaimsListPage() {
  const drafts = useStore(claimsStore);
  const toast = useToast();

  return (
    <div className="page">
      <DisclaimerBar>理賠分析結果僅供參考，非保險公司正式理賠決定。</DisclaimerBar>
      <MockDataNote text="含示範案件，分析使用示範規則與示範條款" />
      <ButtonLink icon="plus" to={routes.claimNew()}>
        新增理賠分析
      </ButtonLink>

      {drafts.length === 0 ? (
        <EmptyState icon="clipboard" title="還沒有理賠分析紀錄" text="選擇商品與版本、輸入事故資訊，分五個步驟完成分析。" />
      ) : (
        <ul className="list" aria-label="理賠分析紀錄">
          {drafts.map((draft) => {
            const summary = summarizeDraft(draft);
            return (
              <li key={draft.id} className="claim-record">
                <Link className="claim-record__link" to={routes.claim(draft.id)}>
                  <span className="row row--between">
                    <span className="list-row__title">{draft.title || '未命名案件'}</span>
                    <Tag tone={summary.tone}>{summary.label}</Tag>
                  </span>
                  <span className="list-row__sub">
                    {draft.picked ? `${draft.picked.productName} · 版本 ${draft.picked.versionLabel}` : '尚未選擇商品'}
                    {draft.facts.diagnosis ? ` · ${draft.facts.diagnosis}` : ''}
                  </span>
                  <span className="list-row__sub">
                    {summary.finished ? '已完成分析' : `步驟 ${draft.step}/${CLAIM_STEPS.length}：${CLAIM_STEPS[draft.step - 1]}`} ·{' '}
                    {formatRecentTime(draft.updatedAt)}
                  </span>
                </Link>
                <IconButton
                  icon="trash"
                  label={`刪除紀錄：${draft.title || '未命名案件'}`}
                  onClick={() => {
                    claimsStore.set((current) => current.filter((item) => item.id !== draft.id));
                    toast('已刪除紀錄');
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
