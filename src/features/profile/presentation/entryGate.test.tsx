import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createProfileContainer } from '../data/profileContainer';
import { EntryGate } from './EntryGate';
import { LocalProfileProvider } from './LocalProfileProvider';

const renderApp = () =>
  render(
    <LocalProfileProvider container={createProfileContainer()}>
      <EntryGate>
        <p>首頁內容</p>
      </EntryGate>
    </LocalProfileProvider>,
  );

describe('opening the app without an account', () => {
  beforeEach(() => window.localStorage.clear());

  it('shows the app straight away, with no sign-in step', async () => {
    renderApp();
    expect(await screen.findByText('首頁內容')).toBeInTheDocument();
    expect(screen.queryByLabelText('密碼')).toBeNull();
  });

  it('asks for the disclaimer once and remembers the answer on this device', async () => {
    const first = renderApp();
    const accept = await screen.findByRole('button', { name: '同意並開始使用' });
    expect(accept).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(accept);
    expect(screen.queryByRole('button', { name: '同意並開始使用' })).toBeNull();
    first.unmount();

    renderApp();
    expect(await screen.findByText('首頁內容')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '同意並開始使用' })).toBeNull();
  });
});
