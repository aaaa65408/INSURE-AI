import { describe, expect, it, vi } from 'vitest';
import { SignInUseCase } from './SignInUseCase';
import { authErrorMessage } from './authErrors';

const repository = () => ({
  signIn: vi.fn(async () => ({ id: 'u1', email: 'agent@example.com' })),
  signOut: vi.fn(async () => undefined),
});

describe('SignInUseCase', () => {
  it('rejects a blank email before calling the provider', async () => {
    const repo = repository();
    await expect(new SignInUseCase(repo).execute({ email: '  ', password: 'secret12' })).rejects.toThrow('EMAIL_REQUIRED');
    expect(repo.signIn).not.toHaveBeenCalled();
  });

  it('rejects a missing password before calling the provider', async () => {
    const repo = repository();
    await expect(new SignInUseCase(repo).execute({ email: 'a@b.tw', password: '' })).rejects.toThrow('PASSWORD_REQUIRED');
    expect(repo.signIn).not.toHaveBeenCalled();
  });

  it('signs in through the repository', async () => {
    const repo = repository();
    await expect(new SignInUseCase(repo).execute({ email: 'a@b.tw', password: 'secret12' })).resolves.toMatchObject({ id: 'u1' });
  });
});

describe('authErrorMessage', () => {
  it('turns provider codes into plain Traditional Chinese', () => {
    expect(authErrorMessage(new Error('INVALID_CREDENTIALS'))).toBe('電子郵件或密碼不正確。');
    expect(authErrorMessage(new Error('EMAIL_REQUIRED'))).toBe('請輸入電子郵件。');
  });
});
