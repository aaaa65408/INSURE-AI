import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { greetingFor } from '@features/dashboard/application/recents';
import { AssistantCard } from '@features/dashboard/presentation/AssistantCard';
import { RecentList } from '@features/dashboard/presentation/RecentList';
import { useMediaQuery, WIDE_QUERY } from '@shared/hooks/useMediaQuery';
import { routes } from '@shared/navigation/routes';
import { useSession } from '@shared/session/session';
import { MockDataNote } from '@shared/ui/Content';
import { Icon, type IconName } from '@shared/ui/Icon';
import { SectionTitle } from '@shared/ui/Pieces';
import { SearchBox } from '@shared/ui/SearchBox';
import '@features/dashboard/presentation/dashboard.css';

interface QuickEntry {
  label: string;
  to: string;
  icon: IconName;
}

const PHONE_ENTRIES: QuickEntry[] = [
  { label: '保單查詢', to: routes.catalog, icon: 'doc' },
  { label: '理賠分析', to: routes.claims, icon: 'clipboard' },
  { label: '商品比較', to: routes.compare, icon: 'scale' },
  { label: '醫療知識', to: routes.medical(), icon: 'stethoscope' },
];

const WIDE_ENTRIES: QuickEntry[] = [...PHONE_ENTRIES.slice(0, 3), { label: 'AI 助理', to: routes.assistant(), icon: 'chat' }];

interface DashboardPageProps {
  /** Favorites preview owned by the favorites feature. */
  favorites: ReactNode;
  /** In-progress claim analyses owned by the claims feature; shown when the right rail is not. */
  claimsInProgress: ReactNode;
}

export function DashboardPage({ favorites, claimsInProgress }: DashboardPageProps) {
  const navigate = useNavigate();
  const { user } = useSession();
  const wide = useMediaQuery(WIDE_QUERY);
  const name = user?.displayName?.trim();
  const greeting = greetingFor(new Date().getHours());

  return (
    <div className="page home">
      <div className="home__greeting">
        <p className="home__hello">{name ? `${name}，${greeting}` : greeting}</p>
        <h1 className="home__headline">今天需要什麼協助？</h1>
      </div>

      <SearchBox
        label="全域搜尋"
        placeholder={wide ? '搜尋保單或輸入問題…' : '搜尋保單、條款、疾病…'}
        showIcon={!wide}
        onSubmit={(text) => text && navigate(routes.search(text))}
      />

      <AssistantCard wide={wide} />

      <nav className="quick-grid" aria-label="快速入口">
        {(wide ? WIDE_ENTRIES : PHONE_ENTRIES).map((entry) => (
          <Link key={entry.label} className="quick-grid__item" to={entry.to}>
            <Icon name={entry.icon} size={22} className="quick-grid__icon" />
            {entry.label}
          </Link>
        ))}
      </nav>

      <MockDataNote text="最近查詢、收藏與理賠分析含示範內容，不是正式資料" />

      <section aria-label="最近查詢">
        <SectionTitle title="最近查詢" actionLabel="全部" actionTo={routes.recent} />
        <RecentList limit={wide ? 5 : 3} />
      </section>

      <section className="home__inline" aria-label="我的收藏">
        <SectionTitle title="我的收藏" actionLabel="全部" actionTo={routes.favorites} />
        {favorites}
      </section>

      <section className="home__inline home__inline--claims" aria-label="進行中的理賠分析">
        <SectionTitle title="進行中的理賠分析" actionLabel="全部" actionTo={routes.claims} />
        {claimsInProgress}
      </section>
    </div>
  );
}
