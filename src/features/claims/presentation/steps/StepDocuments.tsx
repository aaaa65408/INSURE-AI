import { useRef, useState, type ChangeEvent } from 'react';
import type { ClaimDocument, ClaimDocumentType, ClaimDraft } from '@features/claims/domain/claimModels';
import { CLAIM_DOCUMENT_TYPE } from '@features/claims/presentation/claimLabels';
import { Button, IconButton } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { Field } from '@shared/ui/Field';
import { Icon } from '@shared/ui/Icon';
import { EmptyState } from '@shared/ui/States';
import { Tag } from '@shared/ui/Tag';
import { formatFileSize, newId } from '@shared/utils/format';

interface StepProps {
  draft: ClaimDraft;
  onChange(patch: Partial<ClaimDraft>): void;
}

const MAX_BYTES = 30 * 1024 * 1024;

/** Step 4: attach the customer's documents. Only the file name and type are recorded. */
export function StepDocuments({ draft, onChange }: StepProps) {
  const [type, setType] = useState<ClaimDocumentType>('diagnosis_certificate');
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const add = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError('檔案超過 30 MB，請壓縮後再加入。');
      return;
    }
    setError(null);
    const document: ClaimDocument = { id: newId('cdoc'), name: file.name, sizeBytes: file.size, documentType: type };
    onChange({ documents: [...draft.documents, document] });
  };

  return (
    <div className="stack stack--sm">
      <Notice tone="info">
        這裡只記錄文件的名稱與類型，用來判斷還缺哪些資料；檔案內容不會被上傳或解讀，也不會留在紀錄裡。
      </Notice>
      <div className="claim-add">
        <Field label="文件類型" error={error}>
          {(props) => (
            <select {...props} className="select" value={type} onChange={(event) => setType(event.target.value as ClaimDocumentType)}>
              {(Object.keys(CLAIM_DOCUMENT_TYPE) as ClaimDocumentType[]).map((option) => (
                <option key={option} value={option}>
                  {CLAIM_DOCUMENT_TYPE[option]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Button variant="secondary" icon="upload" onClick={() => input.current?.click()}>
          選擇檔案
        </Button>
        <input ref={input} className="sr-only" type="file" accept="application/pdf,image/*" tabIndex={-1} aria-hidden="true" onChange={add} />
      </div>

      {draft.documents.length === 0 ? (
        <EmptyState icon="doc" title="尚未加入文件" text="可以先跳過；分析結果會列出建議補件。" />
      ) : (
        <ul className="list" aria-label="已加入的文件">
          {draft.documents.map((document) => (
            <li key={document.id} className="list-row">
              <span className="list-row__icon">
                <Icon name="doc" size={18} />
              </span>
              <span className="list-row__main">
                <span className="list-row__title">{document.name}</span>
                <span className="list-row__sub">{formatFileSize(document.sizeBytes)}</span>
              </span>
              <Tag>{CLAIM_DOCUMENT_TYPE[document.documentType]}</Tag>
              <IconButton
                icon="trash"
                label={`移除文件：${document.name}`}
                onClick={() => onChange({ documents: draft.documents.filter((item) => item.id !== document.id) })}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
