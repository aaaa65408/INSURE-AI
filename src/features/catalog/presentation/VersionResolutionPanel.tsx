import type { HistoricalProductVersion, VersionResolution } from '@features/catalog/domain/historicalVersion';
import { Button } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { formatPeriod } from '@shared/utils/format';

interface PanelProps {
  resolution: VersionResolution;
  chosenId?: string | null;
  chooseLabel?: string;
  onChoose?(version: HistoricalProductVersion): void;
}

const HEADLINE = {
  resolved: '已找到唯一版本',
  ambiguous: '多個候選版本',
  unresolved: '找不到適用版本',
  conflict: '來源互相矛盾',
} as const;

const TONE = { resolved: 'ok', ambiguous: 'warn', unresolved: 'neutral', conflict: 'bad' } as const;

const FOLLOW_UP = {
  resolved: '請再核對批註條款及客戶的個別契約內容。',
  ambiguous: '條款適用期間重疊，系統不會替您選擇；請依保單首頁或批註確認後自行選定。',
  unresolved: '系統不會自動改用最新版本。請確認日期，或向保險公司查證當時的條款。',
  conflict: '需人工查核後才能判斷適用版本，請勿直接引用。',
} as const;

/** The four outcomes of "find the applicable version by date", each with its reason. */
export function VersionResolutionPanel({ resolution, chosenId, chooseLabel = '查看此版本', onChoose }: PanelProps) {
  const { status, selected, candidates, reasons } = resolution;
  const listed = status === 'resolved' && selected ? [selected] : status === 'ambiguous' ? candidates : [];

  return (
    <div className="stack stack--sm" role="status" aria-live="polite">
      <Notice tone={TONE[status]}>
        <p>
          <b>
            {HEADLINE[status]}
            {status === 'resolved' && selected ? `：${selected.versionLabel}` : ''}
          </b>
        </p>
        {reasons.map((reason) => (
          <p key={reason}>原因：{reason}</p>
        ))}
        <p>{FOLLOW_UP[status]}</p>
      </Notice>

      {listed.length > 0 && (
        <ul className="list">
          {listed.map((version) => (
            <li key={version.productVersionId} className="list-row">
              <span className="list-row__main">
                <span className="list-row__title">版本 {version.versionLabel}</span>
                <span className="list-row__sub">
                  條款適用 {formatPeriod(version.wordingEffectiveFrom, version.wordingEffectiveTo)}
                </span>
              </span>
              {onChoose && (
                <Button
                  variant={chosenId === version.productVersionId ? 'primary' : 'secondary'}
                  size="sm"
                  icon={chosenId === version.productVersionId ? 'check' : undefined}
                  onClick={() => onChoose(version)}
                >
                  {chosenId === version.productVersionId ? '已選定' : chooseLabel}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
