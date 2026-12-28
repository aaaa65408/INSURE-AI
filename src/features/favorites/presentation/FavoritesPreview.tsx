import { Link } from 'react-router-dom';
import { favoritesStore } from '@features/favorites/data/favoritesStore';
import { routes } from '@shared/navigation/routes';
import { Icon } from '@shared/ui/Icon';
import { useStore } from '@shared/utils/createStore';
import '@features/favorites/presentation/favorites.css';

interface PreviewProps {
  /** cards: home grid; list: right rail on tablet and desktop. */
  variant: 'cards' | 'list';
  limit: number;
}

export function FavoritesPreview({ variant, limit }: PreviewProps) {
  const { items } = useStore(favoritesStore);
  const shown = items.slice(0, limit);

  if (shown.length === 0) {
    return (
      <p className="muted small fav-empty">
        還沒有收藏。在商品、條款或 AI 回答上點星號即可加入。 <Link to={routes.catalog}>前往保單查詢</Link>
      </p>
    );
  }

  return (
    <ul className={variant === 'cards' ? 'fav-cards' : 'fav-rail'}>
      {shown.map((item) => (
        <li key={item.id}>
          <Link className={variant === 'cards' ? 'fav-card' : 'fav-rail__row'} to={item.route}>
            <Icon name="star" filled size={16} className="fav-star" />
            <span>{item.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
