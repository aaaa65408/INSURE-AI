import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { medicalRepository } from '@features/medical/data/MockMedicalRepository';
import { normalizeMedicalQuery, type MedicalConceptType } from '@features/medical/domain/medicalModels';
import { MedicalEntryCard } from '@features/medical/presentation/MedicalEntryCard';
import { useAsync } from '@shared/hooks/useAsync';
import { DisclaimerBar, MockDataNote } from '@shared/ui/Content';
import { SearchBox } from '@shared/ui/SearchBox';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Chip } from '@shared/ui/Tag';
import '@features/medical/presentation/medical.css';

const EXAMPLES = ['急性闌尾炎', '心肌梗塞', '割盲腸', 'K35.80'];
type TypeFilter = 'all' | Extract<MedicalConceptType, 'disease' | 'procedure'>;
const FILTERS: { id: TypeFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'disease', label: '疾病' },
  { id: 'procedure', label: '手術' },
];

/** 醫療知識: disease, procedure, code and alias lookup with related clause definitions. */
export function MedicalPage() {
  const [params, setParams] = useSearchParams();
  const [type, setType] = useState<TypeFilter>('all');
  const query = params.get('q')?.trim() ?? '';
  const normalized = normalizeMedicalQuery(query);
  const search = useAsync((signal) => (normalized ? medicalRepository.search(normalized, 20, signal) : Promise.resolve([])), [normalized]);

  const submit = (text: string) => setParams(text ? { q: text } : {}, { replace: true });

  return (
    <div className="page">
      <DisclaimerBar>疾病或手術代碼不等於診斷，也不代表符合保障。</DisclaimerBar>
      <SearchBox label="搜尋醫療知識" placeholder="疾病、手術、別名或醫療代碼" initialValue={query} onSubmit={submit} />
      <div className="chip-row" role="group" aria-label="類型">
        {FILTERS.map((filter) => (
          <Chip key={filter.id} pressed={type === filter.id} onClick={() => setType(filter.id)}>
            {filter.label}
          </Chip>
        ))}
      </div>
      <MockDataNote text="示範資料，尚未匯入經授權的醫療代碼資料" />

      {!normalized ? (
        <EmptyState
          icon="stethoscope"
          title="輸入疾病、手術或代碼"
          text="支援正式名稱、俗稱與代碼，例如："
          action={
            <div className="chip-row" style={{ justifyContent: 'center' }}>
              {EXAMPLES.map((example) => (
                <Chip key={example} onClick={() => submit(example)}>
                  {example}
                </Chip>
              ))}
            </div>
          }
        />
      ) : (
        <AsyncView
          state={search.state}
          onRetry={search.reload}
          loadingLabel="正在查詢醫療知識…"
          isEmpty={(entries) => entries.filter((entry) => type === 'all' || entry.concept.type === type).length === 0}
          empty={<EmptyState icon="stethoscope" title="找不到已收錄的醫學名稱" text="請嘗試正式名稱或代碼，或切換疾病／手術類型。" />}
        >
          {(entries) => (
            <ul className="stack stack--sm" aria-label="查詢結果">
              {entries
                .filter((entry) => type === 'all' || entry.concept.type === type)
                .map((entry) => (
                  <li key={entry.concept.id}>
                    <MedicalEntryCard entry={entry} />
                  </li>
                ))}
            </ul>
          )}
        </AsyncView>
      )}
    </div>
  );
}
