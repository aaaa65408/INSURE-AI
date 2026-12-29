import { beforeEach, describe, expect, it } from 'vitest';
import { LocalProfileRepository } from '../data/LocalProfileRepository';
import { ProfileService } from './ProfileService';

describe('ProfileService', () => {
  beforeEach(() => window.localStorage.clear());

  it('starts unnamed and keeps the display name on the device', async () => {
    const service = new ProfileService(new LocalProfileRepository());
    expect((await service.load()).displayName).toBeNull();
    await service.updateDisplayName('  王小明 ');
    expect((await new ProfileService(new LocalProfileRepository()).load()).displayName).toBe('王小明');
  });

  it('rejects an empty or over-long name', () => {
    const service = new ProfileService(new LocalProfileRepository());
    expect(() => service.updateDisplayName('   ')).toThrow('DISPLAY_NAME_REQUIRED');
    expect(() => service.updateDisplayName('字'.repeat(81))).toThrow('DISPLAY_NAME_TOO_LONG');
  });
});
