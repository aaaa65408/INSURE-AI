import { Link, useSearchParams } from 'react-router-dom';
import { regulationRepository } from '@features/regulations/data/MockRegulationRepository';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { MockDataNote } from '@shared/ui/Content';
import { Icon } from '@shared/ui/Icon';
import { SearchBox } from '@shared/ui/SearchBox';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tag } from '@shared/ui/Tag';
import { formatDate } from '@shared/utils/format';
import '@features/regulations/presentation/regulations.css';

/** 法規查詢: search by regulation name, article number or keyword. */
export function RegulationsPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q')?.trim() ?? '';
  const search = useAsync((signal) => regulationRepository.search(query, signal), [query]);

  return (
    <div className="page">
      <SearchBox
        label="搜尋法規"
        placeholder="法規名稱、條號（例如 第 64 條）或關鍵字"
        initialValue={query}
        onSubmit={(text) => setParams(text ? { q: text } : {}, { replace: true })}
      />
      <MockDataNote text="示範內容：條文為示範摘要，非條文原文，請以全國法規資料庫為準" />
      <AsyncView
        state={search.state}
        onRetry={search.reload}
        loadingLabel="正在查詢法規…"
        isEmpty={(hits) => hits.length === 0}
        empty={<EmptyState icon="law" title="找不到符合的法規" text="請改用法規名稱、條號或其他關鍵字。" />}
      >
        {(hits) => (
          <ul className="stack stack--sm" aria-label="法規清單">
            {hits.map(({ regulation, articles }) => (
              <li key={regulation.id} className="card stack stack--sm">
                <Link className="regulation__head" to={routes.regulation(regulation.id)}>
                  <span className="grow">
                    <span className="card__title">{regulation.name}</span>
                    <span className="muted small regulation__meta">
                      施行日期：{formatDate(regulation.effectiveDate)} · 來源：{regulation.sourceName} · 收錄 {regulation.articles.length} 條
                    </span>
                  </span>
                  <Tag>{regulation.category}</Tag>
                  <Icon name="chevronRight" size={16} className="muted" />
                </Link>
                {articles.length > 0 && (
                  <ul className="list">
                    {articles.map((article) => (
                      <li key={article.no}>
                        <Link className="list-row" to={routes.regulation(regulation.id, article.no)}>
                          <span className="list-row__main">
                            <span className="list-row__title">
                              第 {article.no} 條 {article.heading}
                            </span>
                            <span className="list-row__sub">{article.text}</span>
                          </span>
                          <Icon name="chevronRight" size={16} className="muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </AsyncView>
    </div>
  );
}
