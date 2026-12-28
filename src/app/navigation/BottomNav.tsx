import { Link } from 'react-router-dom';
import { BOTTOM_NAV } from '@app/navigation/navItems';
import type { NavTab } from '@app/navigation/routeHandle';

/** Floating pill navigation for phones; follows the theme, so it is dark in dark mode. */
export function BottomNav({ active }: { active: NavTab }) {
  return (
    <nav className="bottom-nav" aria-label="主要導覽">
      <ul className="bottom-nav__bar">
        {BOTTOM_NAV.map((item) => (
          <li key={item.tab}>
            <Link className="bottom-nav__item" to={item.to} aria-current={item.tab === active ? 'page' : undefined}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
