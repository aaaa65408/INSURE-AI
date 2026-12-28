import type { ClaimDraft, ClaimFacts, ClaimType, TriState } from '@features/claims/domain/claimModels';
import { CLAIM_TYPE, TRI_STATE } from '@features/claims/presentation/claimLabels';
import { Field } from '@shared/ui/Field';
import { todayIso } from '@shared/utils/format';

interface StepProps {
  draft: ClaimDraft;
  onChange(patch: Partial<ClaimDraft>): void;
}

const TRI: TriState[] = ['yes', 'no', 'unsure'];

/** Step 2: accident or illness facts. Unknown answers stay 不確定 and are never assumed. */
export function StepFacts({ draft, onChange }: StepProps) {
  const { facts } = draft;
  const set = (patch: Partial<ClaimFacts>) => onChange({ facts: { ...facts, ...patch } });

  const triState = (label: string, value: TriState, apply: (next: TriState) => void) => (
    <Field label={label}>
      {(props) => (
        <select {...props} className="select" value={value} onChange={(event) => apply(event.target.value as TriState)}>
          {TRI.map((option) => (
            <option key={option} value={option}>
              {TRI_STATE[option]}
            </option>
          ))}
        </select>
      )}
    </Field>
  );

  return (
    <div className="stack stack--sm">
      <div className="field-grid">
        <Field label="理賠類型">
          {(props) => (
            <select {...props} className="select" value={facts.claimType} onChange={(event) => set({ claimType: event.target.value as ClaimType })}>
              {(Object.keys(CLAIM_TYPE) as ClaimType[]).map((type) => (
                <option key={type} value={type}>
                  {CLAIM_TYPE[type]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="疾病或事故內容" hint="例如：急性闌尾炎">
          {(props) => <input {...props} className="input" maxLength={60} value={facts.diagnosis} onChange={(event) => set({ diagnosis: event.target.value })} />}
        </Field>
      </div>
      <div className="field-grid">
        <Field label="事故日期">
          {(props) => <input {...props} className="input" type="date" max={todayIso()} value={facts.eventDate} onChange={(event) => set({ eventDate: event.target.value })} />}
        </Field>
        <Field label="契約起始日" hint="不清楚可留空，等待期間會標示為資料不足。">
          {(props) => (
            <input {...props} className="input" type="date" max={todayIso()} value={facts.contractStartDate} onChange={(event) => set({ contractStartDate: event.target.value })} />
          )}
        </Field>
      </div>
      <div className="field-grid">
        <Field label="住院天數" hint="未住院請填 0；不清楚可留空。">
          {(props) => (
            <input
              {...props}
              className="input"
              type="number"
              inputMode="numeric"
              min={0}
              max={3650}
              value={facts.hospitalDays ?? ''}
              onChange={(event) => set({ hospitalDays: event.target.value === '' ? null : Math.max(0, Math.floor(Number(event.target.value))) })}
            />
          )}
        </Field>
        {triState('是否接受手術', facts.hadSurgery, (hadSurgery) => set({ hadSurgery }))}
        {triState('是否為投保前已存在的疾病', facts.preExisting, (preExisting) => set({ preExisting }))}
      </div>
    </div>
  );
}
