import { routes } from '@shared/navigation/routes';
import { ButtonLink } from '@shared/ui/Button';
import { EmptyState } from '@shared/ui/States';

export function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        icon="search"
        title="找不到這個頁面"
        text="網址可能已變更，或頁面已不存在。"
        action={
          <ButtonLink variant="secondary" size="sm" to={routes.home}>
            回到首頁
          </ButtonLink>
        }
      />
    </div>
  );
}
