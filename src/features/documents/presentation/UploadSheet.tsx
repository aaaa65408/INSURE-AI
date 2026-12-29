import { useRef, useState, type FormEvent } from 'react';
import { fileProblem, findPossibleDuplicate, DOCUMENT_TYPE_LABEL } from '@features/documents/application/uploadRules';
import { documentRepository } from '@features/documents/data/documentsContainer';
import type { DocumentItem, DocumentType, UploadTarget } from '@features/documents/domain/documentModels';
import { errorMessage, isAbortError } from '@shared/errors/errorMessage';
import { Button } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { Field } from '@shared/ui/Field';
import { Overlay } from '@shared/ui/Overlay';
import { ProgressBar } from '@shared/ui/Pieces';
import { formatFileSize } from '@shared/utils/format';

interface UploadSheetProps {
  open: boolean;
  documents: readonly DocumentItem[];
  targets: readonly UploadTarget[];
  onClose(): void;
  onUploaded(document: DocumentItem): void;
}

type Phase = { name: 'form' } | { name: 'uploading'; progress: number } | { name: 'done'; document: DocumentItem } | { name: 'error'; message: string };

/** 上傳流程: choose file -> progress -> done, with a possible-duplicate warning before uploading. */
export function UploadSheet({ open, documents, targets, onClose, onUploaded }: UploadSheetProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<DocumentType>('policy_wording');
  const [targetIndex, setTargetIndex] = useState(0);
  const [versionId, setVersionId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: 'form' });
  const input = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);

  const target = targets[targetIndex];
  const productVersionId = target?.productVersionId ?? versionId.trim();
  const duplicate = file ? findPossibleDuplicate(documents, { title, sizeBytes: file.size, productVersionId }) : null;

  const reset = () => {
    controller.current?.abort();
    setFile(null);
    setTitle('');
    setAllowDuplicate(false);
    setProblem(null);
    setPhase({ name: 'form' });
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid =
      fileProblem(file) ??
      (!title.trim() ? '請輸入文件標題。' : null) ??
      (!productVersionId || !(target?.sourceId ?? sourceId.trim()) ? '請指定商品版本與資料來源。' : null) ??
      (duplicate && !allowDuplicate ? '請先確認這不是重複的文件。' : null);
    setProblem(invalid);
    if (invalid || !file) return;

    controller.current = new AbortController();
    setPhase({ name: 'uploading', progress: 0 });
    try {
      const document = await documentRepository.upload(
        { productVersionId, sourceId: target?.sourceId ?? sourceId.trim(), documentTitle: title.trim(), documentType: type, file },
        (progress) => setPhase({ name: 'uploading', progress }),
        controller.current.signal,
      );
      setPhase({ name: 'done', document });
      onUploaded(document);
    } catch (error) {
      if (isAbortError(error)) return;
      setPhase({ name: 'error', message: errorMessage(error) });
    }
  };

  return (
    <Overlay open={open} title="上傳文件" onClose={close}>
      {phase.name === 'uploading' && (
        <div className="stack stack--sm" role="status">
          <p>正在上傳「{title}」… {Math.round(phase.progress * 100)}%</p>
          <ProgressBar value={Math.round(phase.progress * 100)} max={100} label="上傳進度" />
          <Button variant="secondary" onClick={reset}>
            取消上傳
          </Button>
        </div>
      )}

      {phase.name === 'done' && (
        <div className="stack stack--sm">
          <Notice tone="ok">已在這台裝置建立試用紀錄（只記錄檔名，檔案沒有送出）。OCR 為示範流程，尚未連接正式服務。</Notice>
          <div className="row">
            <Button variant="secondary" onClick={reset}>
              再上傳一份
            </Button>
            <Button onClick={close}>完成</Button>
          </div>
        </div>
      )}

      {phase.name === 'error' && (
        <div className="stack stack--sm">
          <Notice tone="bad">上傳失敗：{phase.message}</Notice>
          <Button onClick={() => setPhase({ name: 'form' })}>回到表單重試</Button>
        </div>
      )}

      {phase.name === 'form' && (
        <form className="stack stack--sm" onSubmit={submit} noValidate>
          <div className="upload-file">
            <Button variant="secondary" icon="upload" onClick={() => input.current?.click()}>
              {file ? '重新選擇檔案' : '選擇 PDF 檔案'}
            </Button>
            <span className="muted small">{file ? `${file.name}（${formatFileSize(file.size)}）` : '僅接受 PDF，上限 30 MB'}</span>
            <input
              ref={input}
              className="sr-only"
              type="file"
              accept="application/pdf,.pdf"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                const chosen = event.target.files?.[0] ?? null;
                event.target.value = '';
                setFile(chosen);
                setAllowDuplicate(false);
                setProblem(fileProblem(chosen));
                if (chosen && !title) setTitle(chosen.name.replace(/\.pdf$/i, ''));
              }}
            />
          </div>
          <Field label="文件標題">
            {(props) => <input {...props} className="input" maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />}
          </Field>
          <Field label="文件類型">
            {(props) => (
              <select {...props} className="select" value={type} onChange={(event) => setType(event.target.value as DocumentType)}>
                {Object.entries(DOCUMENT_TYPE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {targets.length > 0 ? (
            <Field label="商品與版本">
              {(props) => (
                <select {...props} className="select" value={targetIndex} onChange={(event) => setTargetIndex(Number(event.target.value))}>
                  {targets.map((option, index) => (
                    <option key={option.productVersionId} value={index}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          ) : (
            <div className="field-grid">
              <Field label="商品版本 ID" hint="由商品目錄提供的版本識別碼">
                {(props) => <input {...props} className="input" value={versionId} onChange={(event) => setVersionId(event.target.value)} />}
              </Field>
              <Field label="資料來源 ID" hint="文件來源的識別碼">
                {(props) => <input {...props} className="input" value={sourceId} onChange={(event) => setSourceId(event.target.value)} />}
              </Field>
            </div>
          )}

          {duplicate && (
            <Notice tone="warn">
              可能重複：已有「{duplicate.documentTitle}」。請確認不是同一份文件。
              <label className="checkbox">
                <input type="checkbox" checked={allowDuplicate} onChange={(event) => setAllowDuplicate(event.target.checked)} />
                <span>我已確認，仍要上傳</span>
              </label>
            </Notice>
          )}
          {problem && (
            <p className="field__error" role="alert">
              {problem}
            </p>
          )}
          <Button type="submit">開始上傳</Button>
        </form>
      )}
    </Overlay>
  );
}
