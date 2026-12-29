import type { ComparisonRepository, ProductVersionSelection } from '../domain/comparison-repository';
import type { ComparisonDimensionKey, DimensionEvidence } from '../domain/comparison-dimension';
import type { ProductComparisonResult, ComparisonDimensionResult } from '../domain/comparison-result';
import { classifyDimension } from '../domain/classify-dimension';

const LABELS: Record<ComparisonDimensionKey, string> = {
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

export class CompareProducts {
  constructor(private readonly repository: ComparisonRepository) {}

  async execute(input: {
    selections: ProductVersionSelection[];
    dimensions: ComparisonDimensionKey[];
    engineVersion: string;
  }): Promise<ProductComparisonResult> {
    if (input.selections.length < 2 || input.selections.length > 5) {
      throw new Error('Select between 2 and 5 product versions');
    }
    const unique = new Set(input.selections.map((item) => item.productVersionId));
    if (unique.size !== input.selections.length) throw new Error('Duplicate product version selection');

    const evidence = await this.repository.loadDimensionEvidence(input.selections, input.dimensions);
    const dimensions = input.dimensions.map((dimension): ComparisonDimensionResult => {
      const rows = evidence.filter((item) => item.dimension === dimension);
      const status = classifyDimension(rows);
      const products = input.selections.map((selection) => {
        const found = rows.filter((row) => row.evidence.some((source) =>
          source.productVersionId === selection.productVersionId,
        ));
        const first = found[0]?.evidence[0];
        return {
          productId: selection.productId,
          productVersionId: selection.productVersionId,
          productName: first?.productName ?? '商品資料待補',
          versionLabel: first?.versionLabel ?? '版本待確認',
          status: found.length === 0 ? 'unknown' as const : status,
          summary: found.length === 0 ? '缺少已核實的比較資料。' :
            status === 'same_on_evidence' ? '目前已核實資料顯示此維度相同。' :
            status === 'different' ? '目前已核實資料顯示此維度存在差異。' :
            '資料不足或不可直接比較。',
          evidence: found,
        };
      });
      return {
        dimension, label: LABELS[dimension], products, overallStatus: status,
        notes: status === 'unknown' ? ['至少一項資料缺漏或尚未核實。'] :
          status === 'not_comparable' ? ['單位或比較基準不一致，不能直接比較。'] : [],
      };
    });

    return {
      generatedAt: new Date().toISOString(),
      engineVersion: input.engineVersion,
      products: input.selections.map((item) => ({
        productId: item.productId, productVersionId: item.productVersionId,
        productName: '由資料來源補入', versionLabel: '由資料來源補入',
      })),
      dimensions,
      limitations: [
        '比較結果僅反映目前已核實的條款證據，不代表保障完全等同或理賠結果。',
        '保費比較須使用一致的投保條件及報價日期；未標準化時不應比較。',
      ],
    };
  }
}
