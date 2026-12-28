import type { ClaimDraft } from '@features/claims/domain/claimModels';
import { DATE_BASIS_LABEL, useVersionPicker } from '@shared/ports/versionPicker';
import { Notice } from '@shared/ui/Content';
import { Field } from '@shared/ui/Field';
import { formatDate } from '@shared/utils/format';

interface StepProps {
  draft: ClaimDraft;
  initialProductId?: string;
  onChange(patch: Partial<ClaimDraft>): void;
}

/** Step 1: case name, product and the wording version found by date. */
export function StepProduct({ draft, initialProductId, onChange }: StepProps) {
  const VersionPicker = useVersionPicker();
  const { picked } = draft;

  return (
    <div className="stack">
      <Field label="案件名稱" hint="方便日後在紀錄中找到，例如「王先生・住院理賠」。">
        {(props) => (
          <input {...props} className="input" maxLength={40} value={draft.title} onChange={(event) => onChange({ title: event.target.value })} />
        )}
      </Field>

      {picked && (
        <Notice tone="ok">
          已選定：{picked.companyName}｜{picked.productName} 版本 {picked.versionLabel}（依{DATE_BASIS_LABEL[picked.dateBasis]}{' '}
          {formatDate(picked.date)}）。仍須核對批註及個別契約。
        </Notice>
      )}

      <section className="card stack stack--sm" aria-label="選擇商品與版本">
        <h2 className="card__title">選擇商品，依日期找適用版本</h2>
        {VersionPicker ? (
          <VersionPicker
            picked={picked}
            initialProductId={initialProductId}
            onPicked={(version) => {
              if (!version) {
                if (picked) onChange({ picked: null });
                return;
              }
              const datePatch = version.dateBasis === 'contract_start' ? { contractStartDate: version.date } : { eventDate: version.date };
              onChange({ picked: version, facts: { ...draft.facts, ...datePatch } });
            }}
          />
        ) : (
          <Notice tone="warn">版本查找功能尚未啟用。</Notice>
        )}
      </section>
    </div>
  );
}
