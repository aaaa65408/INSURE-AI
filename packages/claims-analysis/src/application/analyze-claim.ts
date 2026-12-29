import type { ClaimCase } from '../domain/claim-case';
import type { PolicyCondition } from '../domain/condition';
import type { ClaimAnalysisResult } from '../domain/analysis-result';
import { evaluateCondition } from '../domain/condition-evaluator';
import { aggregateResults } from '../domain/aggregate-result';

export type ClaimAnalysisInput = {
  claim: ClaimCase;
  conditions: PolicyCondition[];
  requiredDocuments: { documentType: string; reason: string }[];
  limitations?: string[];
  versionResolved: boolean;
};

export class AnalyzeClaim {
  execute(input: ClaimAnalysisInput): ClaimAnalysisResult {
    if (!input.versionResolved) {
      return {
        status: 'requires_human_review',
        summary: '無法確認適用的保單條款版本，暫停理賠條件判斷。',
        conditions: [],
        requiredDocuments: [],
        limitations: ['必須先確認契約日期、事故日期及適用條款版本。'],
      };
    }

    const results = input.conditions.map((condition) => evaluateCondition(condition, input.claim));
    return aggregateResults(results, input.requiredDocuments, input.limitations ?? []);
  }
}
