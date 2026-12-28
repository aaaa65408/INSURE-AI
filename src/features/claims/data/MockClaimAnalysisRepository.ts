import { aggregateResults, requireHumanReview } from '@features/claims/domain/aggregateResults';
import type {
  ClaimAnalysisRepository,
  ClaimAnalysisResult,
  ClaimDraft,
  ConditionType,
  PolicyCondition,
} from '@features/claims/domain/claimModels';
import { evaluateCondition } from '@features/claims/domain/evaluateCondition';
import type { PickedVersion } from '@shared/ports/versionPicker';
import { mockDelay } from '@shared/utils/mockDelay';

type Template = [key: string, type: ConditionType, description: string, clauseNo: number, page: number, reviewed: boolean, documents: string[]];

/** Sample conditions; the real rule engine and reviewed clause data are not connected yet. */
const TEMPLATES: Template[] = [
  ['diagnosis', 'diagnosis_definition', '名詞定義：條款所稱「疾病」及「住院」的定義', 2, 3, false, []],
  ['waiting', 'waiting_period', '等待期間：契約生效日起 30 日後發生的疾病才在保障範圍', 4, 5, true, []],
  ['hospital', 'hospitalization', '住院醫療保險金：經醫師診斷必須住院治療', 6, 7, true, ['住院收據']],
  ['surgery', 'procedure_definition', '手術醫療保險金：接受條款所列的手術項目', 8, 9, true, ['手術紀錄']],
  ['exclusion', 'exclusion', '除外責任：投保前已存在的疾病', 12, 12, true, []],
  ['documents', 'required_document', '理賠申請文件：診斷證明書', 18, 15, true, ['診斷證明書']],
];

const DOCUMENT_REASON: Record<string, string> = {
  診斷證明書: '確認疾病名稱、就醫日期與醫師診斷。',
  住院天數: '住院收據或出院病摘可證明住院期間。',
  '手術名稱及手術紀錄': '核對手術是否列於條款的手術項目表。',
  是否為投保前已存在的疾病: '既往病史或初診日期的病歷紀錄。',
};

const DOCUMENT_NAME: Record<string, string> = {
  診斷證明書: '診斷證明書',
  住院天數: '住院收據／出院病歷摘要',
  '手術名稱及手術紀錄': '手術紀錄',
  是否為投保前已存在的疾病: '病歷摘要',
};

const LIMITATIONS = [
  '只依您輸入的事實與選取的條款分析，沒有檢查批註條款與個別契約。',
  '等待期間以日數簡化計算，沒有處理復效、續保與附約生效日不同的情形。',
  '目前使用示範規則與示範條款，尚未連接正式的條款資料與規則引擎。',
];

export class MockClaimAnalysisRepository implements ClaimAnalysisRepository {
  async loadConditions(picked: PickedVersion, signal?: AbortSignal): Promise<PolicyCondition[]> {
    await mockDelay(signal);
    return TEMPLATES.map(([key, type, description, clauseNo, page, reviewed, documents]) => ({
      key,
      type,
      description,
      reviewed,
      requiredDocuments: documents,
      source: [
        {
          productVersionId: picked.versionId,
          documentId: `doc-${picked.versionId}`,
          documentTitle: `${picked.productName} 保單條款（${picked.versionLabel}）`,
          pageNumber: page,
          clauseId: `c${clauseNo}`,
          clauseCode: `第 ${clauseNo} 條`,
        },
      ],
    }));
  }

  async analyze(draft: ClaimDraft, signal?: AbortSignal): Promise<ClaimAnalysisResult> {
    if (!draft.picked) throw new Error('CLAIM_VERSION_REQUIRED');
    const conditions = (await this.loadConditions(draft.picked, signal)).filter((condition) =>
      draft.selectedConditionKeys.includes(condition.key),
    );
    await mockDelay(signal, 500);
    const results = conditions.map((condition) => evaluateCondition(condition, draft));
    const missing = [...new Set(results.flatMap((item) => item.missingFacts))];
    const requiredDocuments = missing
      .filter((fact) => DOCUMENT_NAME[fact])
      .map((fact) => ({ documentType: DOCUMENT_NAME[fact], reason: DOCUMENT_REASON[fact] }));
    const unreviewed = conditions.filter((condition) => !condition.reviewed).map((condition) => condition.key);
    return requireHumanReview(aggregateResults(results, requiredDocuments, LIMITATIONS), unreviewed);
  }
}
