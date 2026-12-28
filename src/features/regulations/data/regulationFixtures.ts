import type { Regulation } from '@features/regulations/domain/regulationModels';

const SOURCE = { sourceName: '全國法規資料庫', isSummary: true, effectiveDate: null } as const;

/**
 * Sample content: short summaries written for this demo, not the official wording.
 * The backend has no regulation module yet; dates are left unknown rather than guessed.
 */
export const REGULATIONS: Regulation[] = [
  {
    id: 'insurance-act',
    name: '保險法',
    category: '法律',
    ...SOURCE,
    sourceUrl: 'https://law.moj.gov.tw/',
    articles: [
      { no: '54', heading: '契約解釋原則', text: '保險契約的解釋應探求當事人的真意；有疑義時，以作有利於被保險人的解釋為原則。' },
      { no: '64', heading: '據實說明義務', text: '訂約時要保人對保險人的書面詢問應據實說明。故意隱匿或過失遺漏而足以影響危險估計時，保險人得解除契約；解除權的行使有期間限制。' },
      { no: '105', heading: '他人死亡保險的同意', text: '由第三人訂立的死亡保險契約，須經被保險人書面同意並約定保險金額，否則契約無效。' },
      { no: '127', heading: '投保時已在疾病中', text: '健康保險的被保險人在訂約時已在疾病或妊娠情況中者，保險人對該項疾病或分娩不負給付保險金的責任。' },
    ],
  },
  {
    id: 'agent-rules',
    name: '保險業務員管理規則',
    category: '法規命令',
    ...SOURCE,
    sourceUrl: 'https://law.moj.gov.tw/',
    articles: [
      { no: '15', heading: '招攬行為', text: '業務員經授權從事保險招攬，應出示登錄證，並告知授權範圍；其招攬行為視為所屬公司授權範圍內的行為。' },
      { no: '19', heading: '禁止行為', text: '業務員不得有誤導、不實說明、代要保人簽章、挪用保險費或以不當話術勸誘解約等行為，違者依情節受停止招攬或撤銷登錄處分。' },
    ],
  },
  {
    id: 'financial-consumer-protection-act',
    name: '金融消費者保護法',
    category: '法律',
    ...SOURCE,
    sourceUrl: 'https://law.moj.gov.tw/',
    articles: [
      { no: '9', heading: '適合度', text: '金融服務業在訂約前應充分瞭解金融消費者的相關資料，確保商品或服務對該消費者的適合度。' },
      { no: '10', heading: '說明義務', text: '金融服務業在訂約前應向金融消費者充分說明商品、服務及契約的重要內容，並充分揭露風險。' },
    ],
  },
];
