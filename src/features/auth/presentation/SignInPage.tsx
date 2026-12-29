import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authErrorMessage } from '@features/auth/application/authErrors';
import { DEMO_MIN_PASSWORD } from '@features/auth/data/DemoAuthRepository';
import { useAuthActions } from '@features/auth/presentation/AuthSessionProvider';
import type { SignInLocationState } from '@features/auth/presentation/RequireSession';
import { routes } from '@shared/navigation/routes';
import { useSession } from '@shared/session/session';
import { AppIcon } from '@shared/ui/AppIcon';
import { Button } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { Field } from '@shared/ui/Field';
import '@features/auth/presentation/auth.css';

export function SignInPage() {
  const { status, isDemo, authAvailable } = useSession();
  const { signIn } = useAuthActions();
  const location = useLocation();
  const state = (location.state ?? null) as SignInLocationState | null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === 'signed-in') {
    const target = state?.from && state.from !== routes.signIn ? state.from : routes.home;
    return <Navigate to={target} replace />;
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!authAvailable) return;
    setError(null);
    setBusy(true);
    try {
      await signIn({ email, password });
    } catch (cause) {
      setError(authErrorMessage(cause));
      setBusy(false);
    }
  };

  return (
    <main className="sign-in">
      <div className="sign-in__card">
        <div className="sign-in__brand">
          <AppIcon size={56} radius={14} />
          <div>
            <p className="sign-in__name">INSURE AI</p>
            <p className="muted small">保險業務員的條款與理賠助理</p>
          </div>
        </div>
        <h1 className="sign-in__title">登入</h1>

        {(state?.reason === 'expired' || status === 'expired') && (
          <Notice tone="warn">登入已過期，請重新登入。登入後會回到您剛才的頁面。</Notice>
        )}

        {!authAvailable && (
          <Notice tone="warn">
            尚未連接資料庫，無法登入。這個版本沒有設定登入服務，任何帳號密碼都不會被接受；請安裝已連接資料庫的版本，或聯絡系統管理員。
          </Notice>
        )}

        <form className="stack stack--sm" onSubmit={submit} noValidate>
          <Field label="電子郵件">
            {(props) => (
              <input
                {...props}
                className="input"
                type="email"
                autoComplete="username"
                inputMode="email"
                placeholder="name@example.com"
                disabled={!authAvailable}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            )}
          </Field>
          <Field label="密碼" hint={isDemo ? `示範模式：任意 ${DEMO_MIN_PASSWORD} 個字元以上` : undefined}>
            {(props) => (
              <input
                {...props}
                className="input"
                type="password"
                autoComplete="current-password"
                disabled={!authAvailable}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            )}
          </Field>
          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" block disabled={busy || !authAvailable}>
            {busy ? '登入中…' : '登入'}
          </Button>
        </form>

        {isDemo && (
          <Notice tone="info">
            目前是本機開發的示範模式，尚未連接正式登入服務。輸入任一電子郵件與密碼即可進入，請勿輸入真實密碼。正式版本不會有這個模式。
          </Notice>
        )}
        <p className="muted small">AI 分析僅供參考，不是保險公司的正式決定。</p>
      </div>
    </main>
  );
}
