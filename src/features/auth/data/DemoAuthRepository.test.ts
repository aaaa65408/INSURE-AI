import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_SESSION_MS, DemoAuthRepository } from './DemoAuthRepository';

describe('DemoAuthRepository', () => {
  let now = 1_000_000;
  const repository = new DemoAuthRepository(() => now);

  beforeEach(() => {
    window.localStorage.clear();
    now = 1_000_000;
  });

  it('rejects passwords shorter than six characters', async () => {
    await expect(repository.signIn({ email: 'a@b.tw', password: '12345' })).rejects.toThrow('INVALID_CREDENTIALS');
  });

  it('restores an active session', async () => {
    await repository.signIn({ email: 'Agent@Example.com', password: 'secret12' });
    expect(await repository.restore()).toMatchObject({ status: 'active', user: { email: 'agent@example.com' } });
  });

  it('reports an expired session every time until the user signs in again', async () => {
    await repository.signIn({ email: 'a@b.tw', password: 'secret12' });
    now += DEMO_SESSION_MS + 1;
    expect((await repository.restore()).status).toBe('expired');
    expect((await repository.restore()).status).toBe('expired');
    await repository.signIn({ email: 'a@b.tw', password: 'secret12' });
    expect((await repository.restore()).status).toBe('active');
  });

  it('has no session after sign-out', async () => {
    await repository.signIn({ email: 'a@b.tw', password: 'secret12' });
    await repository.signOut();
    expect((await repository.restore()).status).toBe('none');
  });
});
