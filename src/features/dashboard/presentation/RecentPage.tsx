import { recentsStore } from '@features/dashboard/data/recentsStore';
import { RecentList } from '@features/dashboard/presentation/RecentList';
import { Button } from '@shared/ui/Button';
import { useStore } from '@shared/utils/createStore';
import '@features/dashboard/presentation/dashboard.css';

export function RecentPage() {
  const count = useStore(recentsStore).length;
  return (
    <div className="page">
      <div className="row row--between">
        <p className="muted small">共 {count} 筆，只儲存在這台裝置</p>
        <Button variant="ghost" size="sm" disabled={count === 0} onClick={() => recentsStore.set([])}>
          清除紀錄
        </Button>
      </div>
      <RecentList />
    </div>
  );
}
