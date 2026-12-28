import type { HistoricalProductVersion } from '@features/catalog/domain/historicalVersion';
import { REVIEW_STATUS, SALES_STATUS } from '@features/catalog/presentation/catalogLabels';
import { Tag } from '@shared/ui/Tag';
import { formatPeriod } from '@shared/utils/format';

interface TimelineProps {
  versions: readonly HistoricalProductVersion[];
  selectedId: string | null;
  onSelect(versionId: string): void;
}

export function VersionTimeline({ versions, selectedId, onSelect }: TimelineProps) {
  return (
    <ol className="timeline" aria-label="版本時間軸">
      {versions.map((version) => {
        const review = REVIEW_STATUS[version.reviewStatus];
        const sales = SALES_STATUS[version.salesStatus];
        const selected = version.productVersionId === selectedId;
        return (
          <li key={version.productVersionId} className="timeline__item">
            <button
              type="button"
              className="timeline__button"
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(version.productVersionId)}
            >
              <span className="timeline__label">版本 {version.versionLabel}</span>
              <span className="timeline__period">
                條款適用 {formatPeriod(version.wordingEffectiveFrom, version.wordingEffectiveTo)}
              </span>
              <span className="row row--wrap">
                <Tag tone={review.tone}>{review.label}</Tag>
                <Tag tone={sales.tone}>{sales.label}</Tag>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
