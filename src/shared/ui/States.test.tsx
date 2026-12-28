import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '@shared/errors/AppError';
import { AsyncView } from './States';

describe('AsyncView: every async screen has loading, empty, error and retry', () => {
  const view = (state: Parameters<typeof AsyncView<string[]>>[0]['state'], onRetry = vi.fn()) =>
    render(
      <AsyncView state={state} onRetry={onRetry} isEmpty={(items) => items.length === 0} empty={<p>沒有資料</p>}>
        {(items) => <p>{items.join(',')}</p>}
      </AsyncView>,
    );

  it('announces loading', () => {
    view({ status: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent('載入中');
  });

  it('shows the empty state', () => {
    view({ status: 'success', data: [] });
    expect(screen.getByText('沒有資料')).toBeInTheDocument();
  });

  it('shows the data', () => {
    view({ status: 'success', data: ['a', 'b'] });
    expect(screen.getByText('a,b')).toBeInTheDocument();
  });

  it('explains the error in plain words and retries', () => {
    const retry = vi.fn();
    view({ status: 'error', error: new AppError('TIMEOUT', 'Request timed out') }, retry);
    expect(screen.getByRole('alert')).toHaveTextContent('連線逾時，請再試一次。');
    fireEvent.click(screen.getByRole('button', { name: '重試' }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
