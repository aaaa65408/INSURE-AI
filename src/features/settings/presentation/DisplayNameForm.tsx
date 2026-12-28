import { useState, type FormEvent } from 'react';
import { errorMessage } from '@shared/errors/errorMessage';
import { useSession } from '@shared/session/session';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import { useToast } from '@shared/ui/Toast';

const MAX = 80;

/** 顯示名稱: saved through the session, which uses the profile API when it is configured. */
export function DisplayNameForm() {
  const { user, updateDisplayName } = useSession();
  const [name, setName] = useState(user?.displayName ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const unchanged = name.trim() === (user?.displayName ?? '');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError('請輸入顯示名稱。');
    if (trimmed.length > MAX) return setError(`顯示名稱最多 ${MAX} 個字。`);
    setError(null);
    setBusy(true);
    try {
      await updateDisplayName(trimmed);
      toast('已更新顯示名稱');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  return (
    <form className="stack stack--sm" onSubmit={submit} noValidate>
      <Field label="顯示名稱" error={error} hint="會顯示在首頁問候與側邊欄。">
        {(props) => <input {...props} className="input" maxLength={MAX} value={name} onChange={(event) => setName(event.target.value)} />}
      </Field>
      <div>
        <Button type="submit" variant="secondary" disabled={busy || unchanged}>
          {busy ? '儲存中…' : '儲存名稱'}
        </Button>
      </div>
    </form>
  );
}
