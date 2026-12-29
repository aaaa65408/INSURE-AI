import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from '../application/AuthService';
import { DemoAuthRepository } from '../data/DemoAuthRepository';
import { LocalConsentStore } from '../data/LocalConsentStore';
import { LocalProfileRepository } from '../data/LocalProfileRepository';
import { UnavailableAuthRepository } from '../data/UnavailableAuthRepository';
import { AuthSessionProvider } from './AuthSessionProvider';
import { RequireSession } from './RequireSession';
import { SignInPage } from './SignInPage';

const current = { pathname: '' };

function LocationProbe() {
  current.pathname = useLocation().pathname;
  return null;
}

function renderApp(startAt: string, mode: 'demo' | 'unavailable' = 'demo') {
  const auth = mode === 'demo' ? new DemoAuthRepository() : new UnavailableAuthRepository();
  const container = { service: new AuthService(auth, auth, new LocalProfileRepository('王小明')), consent: new LocalConsentStore(), mode };
  render(
    <AuthSessionProvider container={container}>
      <MemoryRouter initialEntries={[startAt]}>
        <LocationProbe />
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route
            path="/catalog/:id"
            element={
              <RequireSession>
                <p>商品頁內容</p>
              </RequireSession>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthSessionProvider>,
  );
}

async function signIn() {
  fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'agent@example.com' } });
  fireEvent.change(screen.getByLabelText('密碼'), { target: { value: 'secret12' } });
  fireEvent.click(screen.getByRole('button', { name: '登入' }));
}

describe('sign-in flow', () => {
  beforeEach(() => window.localStorage.clear());

  it('sends a signed-out visitor to sign-in and returns to the original page afterwards', async () => {
    renderApp('/catalog/p1');
    await screen.findByRole('heading', { name: '登入' });
    expect(current.pathname).toBe('/sign-in');
    await signIn();
    await screen.findByText('商品頁內容');
    expect(current.pathname).toBe('/catalog/p1');
  });

  it('requires the first-use disclaimer before the app can be used, and remembers the consent', async () => {
    renderApp('/catalog/p1');
    await screen.findByRole('heading', { name: '登入' });
    await signIn();
    const dialog = await screen.findByRole('dialog', { name: '使用前請先閱讀' });
    expect(dialog).toHaveTextContent('不是保險公司的正式核保或理賠決定');
    expect(dialog).toHaveTextContent('代碼不等於診斷');
    const agree = screen.getByRole('button', { name: '同意並開始使用' });
    expect(agree).toBeDisabled();
    fireEvent.click(screen.getByLabelText('我已閱讀並了解以上說明'));
    fireEvent.click(agree);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(new LocalConsentStore().hasAccepted('demo-agent@example.com')).toBe(true);
  });

  it('tells the user when the session expired', async () => {
    window.localStorage.setItem('insureai:demo-session', JSON.stringify({ user: { id: 'demo-a@b.tw', email: 'a@b.tw' }, expiresAt: 1 }));
    renderApp('/catalog/p1');
    expect(await screen.findByText(/登入已過期/)).toBeInTheDocument();
  });

  it('shows a plain message for a wrong password', async () => {
    renderApp('/sign-in');
    await screen.findByRole('heading', { name: '登入' });
    fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'agent@example.com' } });
    fireEvent.change(screen.getByLabelText('密碼'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: '登入' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('電子郵件或密碼不正確。');
  });

  it('refuses every sign-in when no sign-in provider is configured', async () => {
    window.localStorage.setItem('insureai:demo-session', JSON.stringify({ user: { id: 'demo-a@b.tw', email: 'a@b.tw' }, expiresAt: Date.now() + 3_600_000 }));
    renderApp('/catalog/p1', 'unavailable');
    expect(await screen.findByText(/尚未連接資料庫，無法登入/)).toBeInTheDocument();
    expect(current.pathname).toBe('/sign-in');
    expect(screen.getByRole('button', { name: '登入' })).toBeDisabled();
    expect(screen.getByLabelText('電子郵件')).toBeDisabled();
    expect(screen.queryByText('商品頁內容')).toBeNull();
  });
});
