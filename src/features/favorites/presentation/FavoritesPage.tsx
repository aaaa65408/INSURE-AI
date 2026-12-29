import { useState } from 'react';
import { Link } from 'react-router-dom';
import { filterFavorites, moveToFolder, removeFavorite, type FavoriteFilter } from '@features/favorites/application/favoritesReducer';
import { favoritesStore } from '@features/favorites/data/favoritesStore';
import { FolderManager } from '@features/favorites/presentation/FolderManager';
import { useOverlayRoute } from '@shared/hooks/useOverlayRoute';
import { routes } from '@shared/navigation/routes';
import { BOOKMARK_KIND_LABEL, type BookmarkKind } from '@shared/ports/bookmarks';
import { Button, ButtonLink, IconButton } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { Icon } from '@shared/ui/Icon';
import { SearchBox } from '@shared/ui/SearchBox';
import { EmptyState } from '@shared/ui/States';
import { Chip, Tag } from '@shared/ui/Tag';
import { useToast } from '@shared/ui/Toast';
import { useStore } from '@shared/utils/createStore';
import '@features/favorites/presentation/favorites.css';

const KINDS = Object.keys(BOOKMARK_KIND_LABEL) as BookmarkKind[];

export function FavoritesPage() {
  const state = useStore(favoritesStore);
  const [filter, setFilter] = useState<FavoriteFilter>({ kind: 'all', folderId: 'all', keyword: '' });
  const folders = useOverlayRoute('favorite-folders');
  const toast = useToast();
  const shown = filterFavorites(state, filter);
  const filtering = filter.kind !== 'all' || filter.folderId !== 'all' || filter.keyword !== '';

  return (
    <div className="page">
      <SearchBox
        label="搜尋收藏"
        placeholder="搜尋收藏的名稱"
        onSubmit={(keyword) => setFilter({ ...filter, keyword })}
        onChange={(keyword) => setFilter({ ...filter, keyword })}
      />
      <div className="chip-row chip-row--scroll" role="group" aria-label="收藏類型">
        <Chip pressed={filter.kind === 'all'} onClick={() => setFilter({ ...filter, kind: 'all' })}>
          全部
        </Chip>
        {KINDS.map((kind) => (
          <Chip key={kind} pressed={filter.kind === kind} onClick={() => setFilter({ ...filter, kind })}>
            {BOOKMARK_KIND_LABEL[kind]}
          </Chip>
        ))}
      </div>
      <div className="row row--between">
        <label className="row grow">
          <span className="sr-only">資料夾</span>
          <select
            className="select"
            value={filter.folderId}
            onChange={(event) => setFilter({ ...filter, folderId: event.target.value })}
          >
            <option value="all">所有資料夾</option>
            <option value="none">未分類</option>
            {state.folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </label>
        <Button variant="secondary" icon="folder" onClick={folders.show}>
          管理資料夾
        </Button>
      </div>
      <MockDataNote text="含示範收藏；收藏目前只儲存在這台裝置" />

      {shown.length === 0 ? (
        filtering ? (
          <EmptyState icon="star" title="沒有符合的收藏" text="請調整類型、資料夾或搜尋文字。" />
        ) : (
          <EmptyState
            icon="star"
            title="還沒有收藏"
            text="在商品、條款、AI 回答、比較結果或法規條文上點星號，就會出現在這裡。"
            action={
              <ButtonLink variant="secondary" size="sm" to={routes.catalog}>
                前往保單查詢
              </ButtonLink>
            }
          />
        )
      ) : (
        <ul className="list" aria-label="收藏清單">
          {shown.map((item) => (
            <li key={item.id} className="fav-item">
              <Link className="fav-item__link" to={item.route}>
                <Icon name="star" filled size={18} className="fav-star" />
                <span className="list-row__main">
                  <span className="list-row__title">{item.title}</span>
                  {item.subtitle && <span className="list-row__sub">{item.subtitle}</span>}
                </span>
                <Tag>{BOOKMARK_KIND_LABEL[item.kind]}</Tag>
              </Link>
              <div className="fav-item__tools">
                <select
                  className="select fav-item__folder"
                  aria-label={`${item.title}的資料夾`}
                  value={item.folderId ?? ''}
                  onChange={(event) => favoritesStore.set((current) => moveToFolder(current, item.id, event.target.value || null))}
                >
                  <option value="">未分類</option>
                  {state.folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
                <IconButton
                  icon="trash"
                  label={`取消收藏：${item.title}`}
                  onClick={() => {
                    favoritesStore.set((current) => removeFavorite(current, item.id));
                    toast('已取消收藏');
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <FolderManager open={folders.open} folders={state.folders} onClose={folders.hide} />
    </div>
  );
}
