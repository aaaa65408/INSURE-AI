import { useState, type FormEvent } from 'react';
import { createFolder, deleteFolder } from '@features/favorites/application/favoritesReducer';
import { favoritesStore } from '@features/favorites/data/favoritesStore';
import type { FavoriteFolder } from '@features/favorites/domain/Favorite';
import { Button, IconButton } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import { Overlay } from '@shared/ui/Overlay';
import { newId } from '@shared/utils/format';

interface FolderManagerProps {
  open: boolean;
  folders: readonly FavoriteFolder[];
  onClose(): void;
}

export function FolderManager({ open, folders, onClose }: FolderManagerProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = createFolder(favoritesStore.get(), name, newId('folder'));
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    favoritesStore.set(result.state);
    setName('');
    setError(null);
  };

  return (
    <Overlay open={open} title="管理資料夾" onClose={onClose}>
      <form className="stack stack--sm" onSubmit={submit} noValidate>
        <Field label="新增資料夾" error={error}>
          {(props) => (
            <input {...props} className="input" value={name} placeholder="例如：客戶陳先生" onChange={(event) => setName(event.target.value)} />
          )}
        </Field>
        <Button type="submit" variant="secondary" icon="plus">
          新增
        </Button>
      </form>
      {folders.length === 0 ? (
        <p className="muted small" style={{ marginTop: 16 }}>
          尚未建立資料夾。
        </p>
      ) : (
        <ul className="list" style={{ marginTop: 16 }}>
          {folders.map((folder) => (
            <li key={folder.id} className="list-row">
              <span className="list-row__main">
                <span className="list-row__title">{folder.name}</span>
              </span>
              <IconButton
                icon="trash"
                label={`刪除資料夾：${folder.name}（收藏會保留）`}
                onClick={() => favoritesStore.set((state) => deleteFolder(state, folder.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </Overlay>
  );
}
