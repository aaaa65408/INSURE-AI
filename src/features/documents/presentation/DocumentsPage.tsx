import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DOCUMENT_TYPE_LABEL, OCR_STATUS, REVIEW_STATE } from '@features/documents/application/uploadRules';
import { documentRepository } from '@features/documents/data/documentsContainer';
import type { DocumentStatus } from '@features/documents/domain/documentModels';
import { UploadSheet } from '@features/documents/presentation/UploadSheet';
import { useAsync } from '@shared/hooks/useAsync';
import { useOverlayRoute } from '@shared/hooks/useOverlayRoute';
import { routes } from '@shared/navigation/routes';
import { Button } from '@shared/ui/Button';
import { MockDataNote, Notice } from '@shared/ui/Content';
import { Icon } from '@shared/ui/Icon';
import { SearchBox } from '@shared/ui/SearchBox';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Chip, Tag } from '@shared/ui/Tag';
import { formatFileSize, formatRecentTime } from '@shared/utils/format';
import '@features/documents/presentation/documents.css';

const STATUS_FILTERS: { id: DocumentStatus | 'all'; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'processing', label: '處理中' },
  { id: 'ready', label: 'OCR 完成' },
  { id: 'failed', label: 'OCR 失敗' },
  { id: 'pending', label: '等待 OCR' },
];

/** 文件管理: list, search, upload, OCR status and review status. */
export function DocumentsPage() {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<DocumentStatus | 'all'>('all');
  const upload = useOverlayRoute('document-upload');
  const request = useAsync(
    async (signal) => {
      const [documents, targets] = await Promise.all([documentRepository.list(signal), documentRepository.listUploadTargets(signal)]);
      return { documents, targets };
    },
    [],
  );
  const loaded = request.state.status === 'success' ? request.state.data : null;

  return (
    <div className="page">
      <div className="documents-top">
        <div className="grow">
          <SearchBox label="搜尋文件" placeholder="文件標題或商品名稱" onSubmit={setKeyword} onChange={setKeyword} />
        </div>
        <Button icon="upload" onClick={upload.show} disabled={!loaded}>
          上傳文件
        </Button>
      </div>
      <div className="chip-row chip-row--scroll" role="group" aria-label="OCR 狀態">
        {STATUS_FILTERS.map((filter) => (
          <Chip key={filter.id} pressed={status === filter.id} onClick={() => setStatus(filter.id)}>
            {filter.label}
          </Chip>
        ))}
      </div>
      <MockDataNote text="本機試用：檔案不會上傳、不會雲端同步，辨識結果為示範內容" />
      <Notice tone="warn">文件儲存與 OCR 尚未完成。請勿放入客戶個資或私人保單；這裡只記錄檔名，資料只留在這台裝置。</Notice>

      <AsyncView state={request.state} onRetry={request.reload} loadingLabel="正在載入文件…" loadingRows={4}>
        {({ documents }) => {
          const needle = keyword.trim().toLowerCase();
          const shown = documents.filter(
            (document) =>
              (status === 'all' || document.status === status) &&
              (!needle || `${document.documentTitle} ${document.productLabel ?? ''}`.toLowerCase().includes(needle)),
          );
          if (documents.length === 0) {
            return <EmptyState icon="folder" title="還沒有文件" text="上傳保單條款、要保書或給付項目表的 PDF，系統會進行 OCR 並送審。" />;
          }
          if (shown.length === 0) return <EmptyState icon="folder" title="沒有符合的文件" text="請調整搜尋文字或狀態篩選。" />;
          return (
            <ul className="list" aria-label="文件清單">
              {shown.map((document) => {
                const ocr = OCR_STATUS[document.status];
                const review = REVIEW_STATE[document.reviewState];
                return (
                  <li key={document.id}>
                    <Link className="list-row document-row" to={routes.document(document.id)}>
                      <span className="list-row__icon">
                        <Icon name="doc" size={18} />
                      </span>
                      <span className="list-row__main">
                        <span className="list-row__title">{document.documentTitle}</span>
                        <span className="list-row__sub">
                          {DOCUMENT_TYPE_LABEL[document.documentType] ?? document.documentType} · {formatFileSize(document.fileSizeBytes)} ·{' '}
                          {document.pageCount === null ? '頁數未知' : `${document.pageCount} 頁`} · {formatRecentTime(document.createdAt)}
                        </span>
                        <span className="row row--wrap" style={{ marginTop: 4 }}>
                          <Tag tone={ocr.tone}>{ocr.label}</Tag>
                          <Tag tone={review.tone}>{review.label}</Tag>
                        </span>
                      </span>
                      <Icon name="chevronRight" size={16} className="muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          );
        }}
      </AsyncView>

      <UploadSheet
        open={upload.open}
        documents={loaded?.documents ?? []}
        targets={loaded?.targets ?? []}
        onClose={upload.hide}
        onUploaded={request.reload}
      />
    </div>
  );
}
