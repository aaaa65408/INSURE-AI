import { Link } from 'react-router-dom';
import { recentsStore } from '@features/dashboard/data/recentsStore';
import { routes } from '@shared/navigation/routes';
import { ButtonLink } from '@shared/ui/Button';
import { EmptyState } from '@shared/ui/States';
import { Tag } from '@shared/ui/Tag';
import { useStore } from '@shared/utils/createStore';
import { formatRecentTime } from '@shared/utils/format';

/** 最近查詢: one line on phones, a five-column row on tablet and desktop. */
export function RecentList({ limit }: { limit?: number }) {
  const items = useStore(recentsStore);
  const shown = limit ? items.slice(0, limit) : items;

  if (shown.length === 0) {
    return (
      <EmptyState
        icon="clock"
        title="還沒有查詢紀錄"
        text="查看過的商品、條款與理賠分析會出現在這裡。"
        action={
          <ButtonLink variant="secondary" size="sm" to={routes.catalog}>
            開始查詢保單
          </ButtonLink>
        }
      />
    );
  }

  return (
    <ul className="list recent">
      {shown.map((item) => (
        <li key={`${item.kind}-${item.refId}`}>
          <Link className="list-row recent__row" to={item.route}>
            <span className="recent__name">
              <b>{item.title}</b>
              {item.tag && <span className="recent__inline-tag"> · {item.tag}</span>}
            </span>
            <span className="recent__company">{item.company ?? '—'}</span>
            <span className="recent__version">{item.versionLabel ?? '—'}</span>
            <span className="recent__tag">{item.tag && <Tag>{item.tag}</Tag>}</span>
            <span className="recent__time">{formatRecentTime(item.at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
