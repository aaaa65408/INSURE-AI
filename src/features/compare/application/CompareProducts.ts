import { classifyDimension } from '@features/compare/domain/classifyDimension';
import type {
  ComparisonDimensionKey,
  ComparisonDimensionResult,
  ComparisonRepository,
  ComparisonStatus,
  PremiumConditions,
  ProductComparisonResult,
} from '@features/compare/domain/comparisonModels';
import type { CompareCandidate } from '@shared/ports/compareTray';

export const DIMENSION_LABEL: Record<ComparisonDimensionKey, string> = {
  insured_event: '保障事故／觸發條件',
  diagnosis_definition: '疾病定義',
  procedure_definition: '手術定義',
  benefit_type: '給付方式',
  benefit_amount: '給付金額／上限',
  waiting_period: '等待期間',
  survival_period: '生存期間',
  exclusion: '除外責任',
  required_evidence: '理賠所需證明',
  renewal_limit: '續保／年齡限制',
  deductible: '自負額／部分負擔',
  premium: '保費',
};

export const COMPARED_DIMENSIONS: ComparisonDimensionKey[] = [
  'insured_event',
  'benefit_type',
  'benefit_amount',
  'waiting_period',
  'survival_period',
  'exclusion',
  'required_evidence',
  'renewal_limit',
  'premium',
];

const SUMMARY: Record<ComparisonStatus, string> = {
  same_on_evidence: '目前已核實資料顯示此項目相同。',
  different: '目前已核實資料顯示此項目存在差異。',
  partial_match: '目前已核實資料顯示此項目部分相符。',
  unknown: '資料不足或尚未核實。',
  not_applicable: '此項目不適用於所選商品。',
  not_comparable: '單位或比較基準不一致，不能直接比較。',
};

const NOTES: Partial<Record<ComparisonStatus, string>> = {
  unknown: '至少一項資料缺漏或尚未核實。',
  not_comparable: '單位或比較基準不一致，不能直接比較。',
};

const PREMIUM_NEEDS_CONDITIONS = '需先輸入年齡、性別、職業類別及繳費方式，才會查詢保費。';
const PREMIUM_NO_RATES = '目前沒有經核實的費率資料，因此不顯示保費，也不會估算。';

/** Neutral, evidence-based comparison. It never ranks products and never invents a premium. */
export class CompareProducts {
  constructor(private readonly repository: ComparisonRepository) {}

  async execute(selected: readonly CompareCandidate[], premium: PremiumConditions | null, signal?: AbortSignal): Promise<ProductComparisonResult> {
    const selections = selected.map((item) => ({ productId: item.productId, productVersionId: item.versionId ?? '' }));
    if (selections.length < 2 || selections.length > 5) throw new Error('COMPARE_SELECTION_COUNT');
    if (new Set(selections.map((item) => item.productVersionId)).size !== selections.length) throw new Error('COMPARE_DUPLICATE_VERSION');

    const evidence = await this.repository.loadDimensionEvidence(selections, COMPARED_DIMENSIONS, signal);
    const dimensions = COMPARED_DIMENSIONS.map((dimension): ComparisonDimensionResult => {
      const rows = evidence.filter((item) => item.dimension === dimension);
      const status = classifyDimension(rows, selections.length);
      const notes = dimension === 'premium' ? [premium ? PREMIUM_NO_RATES : PREMIUM_NEEDS_CONDITIONS] : NOTES[status] ? [NOTES[status]] : [];
      return {
        dimension,
        label: DIMENSION_LABEL[dimension],
        overallStatus: status,
        notes,
        products: selected.map((item) => {
          const found = rows.filter((row) => row.evidence.some((source) => source.productVersionId === item.versionId));
          return {
            productId: item.productId,
            productVersionId: item.versionId ?? '',
            productName: item.productName,
            versionLabel: item.versionLabel ?? '版本待確認',
            status: found.length === 0 ? 'unknown' : status,
            summary: found.length === 0 ? '缺少已核實的比較資料。' : SUMMARY[status],
            evidence: found,
          };
        }),
      };
    });

    return {
      generatedAt: new Date().toISOString(),
      engineVersion: 'mock-1',
      products: selected.map((item) => ({
        productId: item.productId,
        productVersionId: item.versionId ?? '',
        productName: item.productName,
        versionLabel: item.versionLabel ?? '版本待確認',
      })),
      dimensions,
      limitations: [
        '比較結果僅反映目前已核實的條款證據，不代表保障完全等同或理賠結果。',
        '保費比較須使用一致的投保條件及報價日期；未標準化時不應比較。',
        '本比較不對商品排名，也不表示任何商品較佳。',
      ],
    };
  }
}
