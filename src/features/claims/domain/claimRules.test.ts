import { describe, expect, it } from 'vitest';
import { aggregateResults, requireHumanReview } from './aggregateResults';
import { emptyFacts, type ClaimDraft, type ConditionResult, type PolicyCondition } from './claimModels';
import { evaluateCondition } from './evaluateCondition';

const outcome = (value: ConditionResult['outcome']): ConditionResult => ({
  conditionKey: value,
  outcome: value,
  explanation: '',
  evidence: [],
  missingFacts: [],
});

const condition = (type: PolicyCondition['type'], reviewed = true): PolicyCondition => ({
  key: type,
  type,
  description: '',
  source: [],
  requiredDocuments: [],
  reviewed,
});

const draft = (patch: Partial<ClaimDraft['facts']> = {}, documents: ClaimDraft['documents'] = []): ClaimDraft => ({
  id: 'd',
  title: '',
  step: 5,
  picked: null,
  facts: { ...emptyFacts(), ...patch },
  selectedConditionKeys: [],
  documents,
  result: null,
  updatedAt: '',
});

describe('aggregateResults', () => {
  it('is 可能不符合 when any condition is not satisfied, and says it is not a formal denial', () => {
    const result = aggregateResults([outcome('potentially_satisfied'), outcome('not_satisfied'), outcome('unknown')], []);
    expect(result.status).toBe('not_eligible_on_known_facts');
    expect(result.summary).toContain('不是保險公司的正式拒賠決定');
  });

  it('is 資料不足 when nothing fails but something is unknown', () => {
    expect(aggregateResults([outcome('potentially_satisfied'), outcome('unknown')], []).status).toBe('insufficient_information');
  });

  it('is 可能符合 only when every checked condition passes, without promising payment', () => {
    const result = aggregateResults([outcome('potentially_satisfied'), outcome('not_applicable')], []);
    expect(result.status).toBe('potentially_eligible');
    expect(result.summary).toContain('不代表保險公司必然給付');
  });

  it('becomes 需要人工確認 when an unreviewed clause was used', () => {
    const base = aggregateResults([outcome('potentially_satisfied')], []);
    expect(requireHumanReview(base, ['diagnosis']).status).toBe('requires_human_review');
    expect(requireHumanReview(base, []).status).toBe('potentially_eligible');
  });
});

describe('evaluateCondition', () => {
  it('fails the waiting period inside 30 days and passes after it', () => {
    const waiting = condition('waiting_period');
    expect(evaluateCondition(waiting, draft({ contractStartDate: '2024-01-01', eventDate: '2024-01-20' })).outcome).toBe('not_satisfied');
    expect(evaluateCondition(waiting, draft({ contractStartDate: '2024-01-01', eventDate: '2024-03-01' })).outcome).toBe('potentially_satisfied');
  });

  it('keeps missing dates unknown and lists what is missing', () => {
    const result = evaluateCondition(condition('waiting_period'), draft({ eventDate: '2024-03-01' }));
    expect(result.outcome).toBe('unknown');
    expect(result.missingFacts).toEqual(['契約起始日']);
  });

  it('asks for the diagnosis certificate until one is attached', () => {
    const required = condition('required_document');
    expect(evaluateCondition(required, draft()).missingFacts).toEqual(['診斷證明書']);
    const attached = draft({}, [{ id: '1', name: 'a.pdf', sizeBytes: 1, documentType: 'diagnosis_certificate' }]);
    expect(evaluateCondition(required, attached).outcome).toBe('potentially_satisfied');
  });

  it('never uses an unreviewed clause as a basis', () => {
    expect(evaluateCondition(condition('exclusion', false), draft({ preExisting: 'no' })).outcome).toBe('unknown');
  });
});
