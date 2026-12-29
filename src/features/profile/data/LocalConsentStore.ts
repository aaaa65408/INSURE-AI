import { DISCLAIMER_VERSION, type ConsentStore } from '@features/profile/domain/disclaimer';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';

const KEY = 'disclaimer-consent';

export class LocalConsentStore implements ConsentStore {
  hasAccepted(userId: string): boolean {
    return readJson<Record<string, string>>(KEY, {})[userId] === DISCLAIMER_VERSION;
  }

  accept(userId: string): void {
    writeJson(KEY, { ...readJson<Record<string, string>>(KEY, {}), [userId]: DISCLAIMER_VERSION });
  }
}
