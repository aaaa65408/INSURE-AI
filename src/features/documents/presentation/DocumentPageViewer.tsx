import { useState } from 'react';
import { confidenceLabel } from '@features/documents/application/uploadRules';
import { documentRepository } from '@features/documents/data/documentsContainer';
import { PAGE_SIZE } from '@features/documents/domain/documentModels';
import { useAsync } from '@shared/hooks/useAsync';
import { Button } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tag } from '@shared/ui/Tag';

/** 逐頁檢視: one page of recognised text at a time, loaded on demand. */
export function DocumentPageViewer({ documentId, pageCount }: { documentId: string; pageCount: number | null }) {
  const [index, setIndex] = useState(0);
  const pages = useAsync((signal) => documentRepository.listPages(documentId, PAGE_SIZE, index, signal), [documentId, index]);
  const last = pageCount === null ? null : pageCount - 1;

  return (
    <section className="stack stack--sm" aria-label="文件內容預覽">
      <div className="row row--between">
        <h3 className="card__title">內容預覽</h3>
        <span className="muted small" role="status">
          第 {index + 1} 頁{pageCount === null ? '' : `，共 ${pageCount} 頁`}
        </span>
      </div>
      <Notice tone="info">以下是 OCR 辨識出的文字。信心度僅作為參考，不代表內容正確，請對照原始文件。</Notice>
      <AsyncView
        state={pages.state}
        onRetry={pages.reload}
        loadingLabel="正在載入頁面…"
        loadingRows={2}
        isEmpty={(items) => items.length === 0}
        empty={<EmptyState icon="doc" title="這一頁沒有內容" text="已經是最後一頁，或這一頁尚未完成辨識。" />}
      >
        {(items) =>
          items.map((page) => (
            <article key={page.pageNumber} className="document-page">
              <Tag tone="neutral">{confidenceLabel(page.extractionConfidence)}</Tag>
              <p className="document-page__text">{page.extractedText ?? '這一頁沒有辨識出文字。'}</p>
            </article>
          ))
        }
      </AsyncView>
      <div className="row">
        <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          上一頁
        </Button>
        <Button variant="secondary" disabled={last !== null && index >= last} onClick={() => setIndex(index + 1)}>
          下一頁
        </Button>
      </div>
    </section>
  );
}
