import { Link } from 'react-router-dom';
import { ClaimsInProgress } from '@features/claims';
import { FavoritesPreview } from '@features/favorites';
import { routes } from '@shared/navigation/routes';

/** Right column of the home screen on tablet landscape and desktop. */
export function HomeRail() {
  return (
    <>
      <section aria-label="我的收藏">
        <h2 className="rail__title">
          <Link to={routes.favorites}>我的收藏</Link>
        </h2>
        <FavoritesPreview variant="list" limit={4} />
      </section>
      <section aria-label="進行中的理賠分析">
        <h2 className="rail__title">
          <Link to={routes.claims}>進行中的理賠分析</Link>
        </h2>
        <ClaimsInProgress limit={2} />
      </section>
    </>
  );
}
