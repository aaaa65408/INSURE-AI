import { resolveHistoricalVersion } from '../domain/version-resolution';
import type { HistoricalProductVersion } from '../domain/historical-version';

export class ResolveProductVersion {
  execute(input: {
    versions: HistoricalProductVersion[];
    contractStartDate?: string;
    eventDate?: string;
  }) {
    return resolveHistoricalVersion(input);
  }
}
