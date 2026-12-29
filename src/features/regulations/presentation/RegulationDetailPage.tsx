import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { regulationRepository } from '@features/regulations/data/MockRegulationRepository';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { useActivityLog } from '@shared/ports/activityLog';
import { BookmarkButton } from '@shared/ui/Actions';
import { ButtonLink } from '@shared/ui/Button';
import { ClauseBlock, MockDataNote, Notice } from '@shared/ui/Content';
import { DefList } from '@shared/ui/Pieces';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Chip } from '@shared/ui/Tag';
import { formatDate } from '@shared/utils/format';
import '@features/regulations/presentation/regulations.css';

/** Regulation text with article positioning, effective date, source, bookmark and AI explanation. */
export function RegulationDetailPage() {
  const { regulationId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const focused = params.get('article');
  const activity = useActivityLog();
  const request = useAsync((signal) => regulationRepository.get(regulationId, signal), [regulationId]);
  const loaded = request.state.status === 'success' ? request.state.data : null;

  useEffect(() => {
    if (!loaded) return;
    activity.record({ kind: 'regulation', refId: loaded.id, title: loaded.name, tag: '法規', route: routes.regulation(loaded.id) });
  }, [loaded?.id]);

  useEffect(() => {
    if (loaded && focused) window.document.getElementById(`article-${focused}`)?.scrollIntoView({ block: 'start' });
  }, [loaded?.id, focused]);

  return (
    <div className="page">
      <MockDataNote text="條文為示範摘要，非條文原文，請以全國法規資料庫為準" />
      <AsyncView
        state={request.state}
        onRetry={request.reload}
        loadingLabel="正在載入法規…"
        isEmpty={(regulation) => regulation === null}
        empty={
          <EmptyState
            icon="law"
            title="找不到這部法規"
            action={
              <ButtonLink variant="secondary" size="sm" to={routes.regulations}>
                回到法規查詢
              </ButtonLink>
            }
          />
        }
      >
        {(regulation) =>
          regulation && (
            <>
              <header className="card stack stack--sm">
                <h2 className="page__title">{regulation.name}</h2>
                <DefList
                  items={[
                    { term: '類別', value: regulation.category },
                    { term: '施行日期', value: formatDate(regulation.effectiveDate), gap: !regulation.effectiveDate },
                    {
                      term: '資料來源',
                      value: (
                        <a href={regulation.sourceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--brand)' }}>
                          {regulation.sourceName}
                        </a>
                      ),
                    },
                  ]}
                />
                {regulation.isSummary && (
                  <Notice tone="warn">以下為示範摘要，不是條文原文。引用前請至資料來源查閱現行條文與施行日期。</Notice>
                )}
              </header>

              <div className="chip-row chip-row--scroll" role="group" aria-label="條號定位">
                {regulation.articles.map((article) => (
                  <Chip key={article.no} pressed={article.no === focused} onClick={() => setParams({ article: article.no }, { replace: true })}>
                    第 {article.no} 條
                  </Chip>
                ))}
              </div>

              {regulation.articles.map((article) => (
                <article key={article.no} id={`article-${article.no}`} className="regulation__article" data-focused={article.no === focused || undefined}>
                  <header className="row row--between">
                    <h3 className="card__title">
                      第 {article.no} 條 {article.heading}
                    </h3>
                    <BookmarkButton
                      target={{
                        kind: 'regulation',
                        refId: `${regulation.id}#${article.no}`,
                        title: `${regulation.name}第 ${article.no} 條`,
                        subtitle: article.heading,
                        route: routes.regulation(regulation.id, article.no),
                      }}
                    />
                  </header>
                  <ClauseBlock label={regulation.isSummary ? '條文示範摘要（非原文）' : '條文原文'}>{article.text}</ClauseBlock>
                  <div>
                    <ButtonLink
                      variant="secondary"
                      size="sm"
                      icon="chat"
                      to={routes.assistant(`請解釋${regulation.name}第 ${article.no} 條「${article.heading}」對業務員的意義`)}
                    >
                      AI 解釋
                    </ButtonLink>
                  </div>
                </article>
              ))}
            </>
          )
        }
      </AsyncView>
    </div>
  );
}
