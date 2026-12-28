import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { clauseRepository } from '@features/clauses/data/MockClauseRepository';
import { searchClauses, type ClauseDocument } from '@features/clauses/domain/clauseModels';
import { ClauseArticle } from '@features/clauses/presentation/ClauseArticle';
import { useAsync } from '@shared/hooks/useAsync';
import { useOverlayRoute } from '@shared/hooks/useOverlayRoute';
import { routes } from '@shared/navigation/routes';
import { useActivityLog } from '@shared/ports/activityLog';
import { Button, ButtonLink } from '@shared/ui/Button';
import { LicenseNotice, MockDataNote } from '@shared/ui/Content';
import { Overlay } from '@shared/ui/Overlay';
import { SearchBox } from '@shared/ui/SearchBox';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { VerifiedTag } from '@shared/ui/Tag';
import '@features/clauses/presentation/clauses.css';

/** 保單條款: table of contents, full text with page numbers, keyword search and clause positioning. */
export function ClauseReaderPage() {
  const { documentId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const focusedId = params.get('clause');
  const [keyword, setKeyword] = useState('');
  const toc = useOverlayRoute('clause-toc');
  const activity = useActivityLog();
  const request = useAsync((signal) => clauseRepository.getDocument(documentId, signal), [documentId]);
  const loaded = request.state.status === 'success' ? request.state.data : null;

  useEffect(() => {
    if (!loaded) return;
    activity.record({
      kind: 'clause',
      refId: loaded.documentId,
      title: loaded.productName,
      company: loaded.companyName,
      versionLabel: loaded.versionLabel,
      tag: '條款',
      route: routes.clauses(loaded.documentId),
    });
  }, [loaded?.documentId]);

  useEffect(() => {
    if (!loaded || !focusedId) return;
    window.document.getElementById(focusedId)?.scrollIntoView({ block: 'start' });
  }, [loaded?.documentId, focusedId]);

  const jump = (clauseId: string) => {
    setKeyword('');
    const next = new URLSearchParams(params);
    next.set('clause', clauseId);
    setParams(next, { replace: true, state: null });
  };

  const tableOfContents = (document: ClauseDocument) => (
    <ol className="clause-toc__list">
      {document.clauses.map((clause) => (
        <li key={clause.id}>
          <button type="button" className="clause-toc__item" aria-current={clause.id === focusedId ? 'true' : undefined} onClick={() => jump(clause.id)}>
            <span>
              {clause.code} {clause.title}
            </span>
            <span className="muted">第 {clause.pageNumber} 頁</span>
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="page clause-page">
      <AsyncView
        state={request.state}
        onRetry={request.reload}
        loadingLabel="正在載入條款…"
        loadingRows={4}
        isEmpty={(document) => document === null}
        empty={
          <EmptyState
            icon="doc"
            title="找不到這份條款"
            text="文件不存在，或尚未提供可閱讀的條款內容。"
            action={
              <ButtonLink variant="secondary" size="sm" to={routes.catalog}>
                回到保單查詢
              </ButtonLink>
            }
          />
        }
      >
        {(document) => {
          if (!document) return null;
          const { clauses, matchCount } = searchClauses(document.clauses, keyword);
          return (
            <>
              <header className="card stack stack--sm">
                <div>
                  <h2 className="page__title">{document.productName}</h2>
                  <p className="muted small">
                    {document.companyName} · {document.title} · 共 {document.pageCount} 頁
                  </p>
                </div>
                <div className="row row--wrap">
                  <VerifiedTag verified={document.verified} />
                  <span className="muted small">來源：{document.sourceLabel}</span>
                </div>
                <MockDataNote text="示範條款內容，請勿作為正式條款引用" />
              </header>

              {document.licenseRestricted && <LicenseNotice sourceUrl={document.sourceUrl} />}

              <div className="clause-tools">
                {!document.licenseRestricted && (
                  <div className="grow">
                    <SearchBox label="在條款中搜尋" placeholder="在條款中搜尋關鍵字" onSubmit={setKeyword} onChange={setKeyword} />
                  </div>
                )}
                <span className="clause-tools__toc">
                  <Button variant="secondary" icon="list" onClick={toc.show}>
                    目錄
                  </Button>
                </span>
              </div>
              {keyword.trim() && (
                <p className="muted small" role="status">
                  {matchCount > 0 ? `找到 ${matchCount} 處，分布在 ${clauses.length} 條` : '這份條款沒有符合的內容'}
                </p>
              )}

              <div className="clause-layout">
                <nav className="clause-toc card" aria-label="條款目錄">
                  <h3 className="card__title">條款目錄</h3>
                  {tableOfContents(document)}
                </nav>
                <div className="stack">
                  {clauses.length === 0 ? (
                    <EmptyState title="沒有符合的條文" text="請換個關鍵字，或清除搜尋以顯示全文。" />
                  ) : (
                    clauses.map((clause) => (
                      <ClauseArticle key={clause.id} document={document} clause={clause} keyword={keyword} focused={clause.id === focusedId} />
                    ))
                  )}
                </div>
              </div>

              <Overlay open={toc.open} title="條款目錄" onClose={toc.hide}>
                {tableOfContents(document)}
              </Overlay>
            </>
          );
        }}
      </AsyncView>
    </div>
  );
}
