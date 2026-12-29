import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { canStartOcr, DOCUMENT_TYPE_LABEL, OCR_STATUS, REVIEW_STATE } from '@features/documents/application/uploadRules';
import { documentRepository, isDocumentsMock } from '@features/documents/data/documentsContainer';
import { DocumentPageViewer } from '@features/documents/presentation/DocumentPageViewer';
import { errorMessage } from '@shared/errors/errorMessage';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { Button, ButtonLink } from '@shared/ui/Button';
import { MockDataNote, Notice } from '@shared/ui/Content';
import { DefList } from '@shared/ui/Pieces';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tag } from '@shared/ui/Tag';
import { useToast } from '@shared/ui/Toast';
import { formatDate, formatFileSize, newId } from '@shared/utils/format';
import '@features/documents/presentation/documents.css';

/** Document metadata, OCR and review status, and page-by-page preview once OCR is ready. */
export function DocumentDetailPage() {
  const { documentId = '' } = useParams();
  const request = useAsync((signal) => documentRepository.get(documentId, signal), [documentId]);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const startOcr = async () => {
    setBusy(true);
    setOcrError(null);
    try {
      await documentRepository.startOcr(documentId, newId('ocr-job-request'));
      toast('已送出 OCR 工作');
      request.reload();
    } catch (error) {
      setOcrError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      {isDocumentsMock && <MockDataNote text="示範文件與示範辨識結果，不是正式資料" />}
      <AsyncView
        state={request.state}
        onRetry={request.reload}
        loadingLabel="正在載入文件…"
        isEmpty={(document) => document === null}
        empty={
          <EmptyState
            icon="folder"
            title="找不到這份文件"
            action={
              <ButtonLink variant="secondary" size="sm" to={routes.documents}>
                回到文件管理
              </ButtonLink>
            }
          />
        }
      >
        {(document) => {
          if (!document) return null;
          const ocr = OCR_STATUS[document.status];
          const review = REVIEW_STATE[document.reviewState];
          return (
            <>
              <section className="card stack stack--sm" aria-label="文件資訊">
                <h2 className="page__title">{document.documentTitle}</h2>
                <div className="row row--wrap">
                  <Tag tone={ocr.tone}>{ocr.label}</Tag>
                  <Tag tone={review.tone}>{review.label}</Tag>
                </div>
                <DefList
                  items={[
                    { term: '文件類型', value: DOCUMENT_TYPE_LABEL[document.documentType] ?? document.documentType },
                    { term: '商品與版本', value: document.productLabel ?? '未知', gap: !document.productLabel },
                    { term: '檔案大小', value: formatFileSize(document.fileSizeBytes), gap: document.fileSizeBytes === null },
                    { term: '頁數', value: document.pageCount === null ? '未知' : `${document.pageCount} 頁`, gap: document.pageCount === null },
                    { term: '上傳日期', value: formatDate(document.createdAt) },
                  ]}
                />
                {canStartOcr(document.status) && (
                  <Button variant="secondary" disabled={busy} onClick={startOcr}>
                    {busy ? '送出中…' : document.status === 'failed' ? '重新啟動 OCR' : '啟動 OCR'}
                  </Button>
                )}
                {ocrError && (
                  <p className="field__error" role="alert">
                    {ocrError}
                  </p>
                )}
              </section>

              {document.status === 'ready' && <DocumentPageViewer documentId={document.id} pageCount={document.pageCount} />}
              {document.status === 'processing' && (
                <Notice tone="info">
                  文件正在進行 OCR，完成後可以逐頁檢視。{' '}
                  <button type="button" style={{ textDecoration: 'underline' }} onClick={request.reload}>
                    重新整理
                  </button>
                </Notice>
              )}
              {document.status === 'pending' && <Notice tone="neutral">文件尚未開始 OCR。啟動後才能逐頁檢視內容。</Notice>}
              {document.status === 'failed' && <Notice tone="bad">OCR 失敗，沒有可檢視的內容。請重新啟動 OCR，或上傳較清晰的檔案。</Notice>}
              {document.status === 'restricted' && <Notice tone="warn">此文件受授權限制，不提供內容預覽與下載。</Notice>}
            </>
          );
        }}
      </AsyncView>
    </div>
  );
}
