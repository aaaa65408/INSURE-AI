import { describe, expect, it } from 'vitest';
import { newDraft, patchDraft, stepBlocker, summarizeDraft } from './claimDrafts';

const base = newDraft('c1', 't0');
const picked = {
  productId: 'p',
  productName: '商品',
  companyName: '公司',
  versionId: 'v',
  versionLabel: 'v1',
  dateBasis: 'contract_start',
  date: '2024-01-01',
} as const;

describe('claim analysis steps', () => {
  it('requires a case name and a version found by date before leaving step 1', () => {
    expect(stepBlocker(base, 1)).toBe('請輸入案件名稱。');
    expect(stepBlocker({ ...base, title: '案件' }, 1)).toContain('適用版本');
    expect(stepBlocker({ ...base, title: '案件', picked }, 1)).toBeNull();
  });

  it('requires at least one clause in step 3', () => {
    expect(stepBlocker(base, 3)).toBe('請至少選擇一項條款。');
  });

  it('drops the previous result when the inputs change', () => {
    const analysed = patchDraft(base, { result: { status: 'potentially_eligible', summary: '', conditions: [], requiredDocuments: [], limitations: [] } }, 't1');
    expect(analysed.result).not.toBeNull();
    expect(patchDraft(analysed, { documents: [] }, 't2').result).toBeNull();
    expect(patchDraft(analysed, { title: '改名' }, 't2').result).not.toBeNull();
  });

  it('flags a missing diagnosis certificate from step 3 on', () => {
    expect(summarizeDraft({ ...base, step: 3 })).toMatchObject({ label: '資料不足', hint: '缺少診斷證明書' });
    expect(summarizeDraft({ ...base, step: 1 }).label).toBe('進行中');
  });
});
