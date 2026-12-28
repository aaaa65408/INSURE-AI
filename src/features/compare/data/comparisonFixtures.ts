import {
  UNIT_LIST,
  UNIT_NOT_APPLICABLE,
  type ComparisonDimensionKey,
  type CompareProductInfo,
} from '@features/compare/domain/comparisonModels';

type Cell = [value: string | number | undefined, unit: string, description: string, clauseNo: number, page: number];

export interface EvidenceFixture {
  versionId: string;
  reviewed: boolean;
  cells: Partial<Record<ComparisonDimensionKey, Cell>>;
}

const NA: Cell = [undefined, UNIT_NOT_APPLICABLE, '此商品沒有這項約定', 0, 0];

/** Sample product directory (fictional insurers). Older versions have no verified evidence. */
export const DIRECTORY: CompareProductInfo[] = [
  { productId: 'prd-anxin-med', productName: '安心久久住院醫療', companyName: '國泰和人壽', versions: [{ versionId: 'prd-anxin-med-v3.2', versionLabel: 'v3.2' }, { versionId: 'prd-anxin-med-v2.0', versionLabel: 'v2.0' }] },
  { productId: 'prd-kangjian-med', productName: '康健終身醫療險', companyName: '遠和人壽', versions: [{ versionId: 'prd-kangjian-med-v2.1', versionLabel: 'v2.1' }, { versionId: 'prd-kangjian-med-v2.0', versionLabel: 'v2.0' }] },
  { productId: 'prd-lehuo-reimb', productName: '樂活實支實付附約', companyName: '富達康人壽', versions: [{ versionId: 'prd-lehuo-reimb-v1.4', versionLabel: 'v1.4' }, { versionId: 'prd-lehuo-reimb-v1.3', versionLabel: 'v1.3' }] },
  { productId: 'prd-shouhu-ci', productName: '守護一生重大傷病', companyName: '新光安泰人壽', versions: [{ versionId: 'prd-shouhu-ci-v2.0', versionLabel: 'v2.0' }] },
  { productId: 'prd-qinghao-cancer', productName: '晴好癌症終身險', companyName: '遠和人壽', versions: [{ versionId: 'prd-qinghao-cancer-v4.1', versionLabel: 'v4.1' }] },
  { productId: 'prd-pingan-acc', productName: '平安意外傷害險', companyName: '國泰和人壽', versions: [{ versionId: 'prd-pingan-acc-v2.3', versionLabel: 'v2.3' }] },
  { productId: 'prd-changle-ltc', productName: '長樂長期照顧險', companyName: '新光安泰人壽', versions: [{ versionId: 'prd-changle-ltc-v1.0', versionLabel: 'v1.0' }] },
  { productId: 'prd-anxin-cancer-old', productName: '安心守護癌症險', companyName: '富達康人壽', versions: [{ versionId: 'prd-anxin-cancer-old-v1.2', versionLabel: 'v1.2' }] },
];

/** Sample evidence. No premium cells exist on purpose: there is no verified rate data. */
export const EVIDENCE: EvidenceFixture[] = [
  {
    versionId: 'prd-anxin-med-v3.2',
    reviewed: true,
    cells: {
      insured_event: ['疾病或意外傷害住院', '', '因疾病或意外傷害經醫師診斷必須住院治療', 5, 6],
      benefit_type: ['日額給付', '', '依住院日數給付住院醫療保險金', 6, 7],
      benefit_amount: [1000, '元／日', '每日 1,000 元，每次住院最高 365 日', 6, 7],
      waiting_period: [30, '日', '契約生效日起 30 日', 4, 5],
      survival_period: NA,
      exclusion: ['既往症、美容手術、懷孕分娩', UNIT_LIST, '投保前已存在的疾病、美容手術、懷孕及分娩', 12, 12],
      required_evidence: ['診斷證明書、住院收據', UNIT_LIST, '診斷證明書及住院收據', 18, 15],
      renewal_limit: [75, '歲', '保證續保至 75 歲', 20, 17],
    },
  },
  {
    versionId: 'prd-kangjian-med-v2.1',
    reviewed: true,
    cells: {
      insured_event: ['疾病或意外傷害住院', '', '因疾病或意外傷害經醫師診斷必須住院治療', 5, 6],
      benefit_type: ['日額給付', '', '依住院日數給付住院醫療保險金', 6, 8],
      benefit_amount: [2000, '元／日', '每日 2,000 元，每次住院最高 180 日', 6, 8],
      waiting_period: [30, '日', '契約生效日起 30 日', 4, 5],
      survival_period: NA,
      exclusion: ['既往症、美容手術、牙科治療', UNIT_LIST, '投保前已存在的疾病、美容手術、非因意外的牙科治療', 12, 13],
      required_evidence: ['診斷證明書、住院收據', UNIT_LIST, '診斷證明書及住院收據', 18, 16],
      renewal_limit: ['終身', '', '終身保障，無續保年齡上限', 20, 18],
    },
  },
  {
    versionId: 'prd-lehuo-reimb-v1.4',
    reviewed: true,
    cells: {
      insured_event: ['疾病或意外傷害住院', '', '因疾病或意外傷害住院診療', 5, 4],
      benefit_type: ['實支實付', '', '依實際支出的醫療費用在限額內給付', 6, 5],
      benefit_amount: [100000, '元／次', '每次住院醫療費用限額 100,000 元', 6, 5],
      waiting_period: [30, '日', '契約生效日起 30 日', 4, 3],
      survival_period: NA,
      exclusion: ['既往症、美容手術、懷孕分娩', UNIT_LIST, '投保前已存在的疾病、美容手術、懷孕及分娩', 12, 9],
      required_evidence: ['診斷證明書、醫療費用收據正本', UNIT_LIST, '診斷證明書及醫療費用收據正本', 18, 12],
      renewal_limit: [80, '歲', '保證續保至 80 歲', 20, 13],
    },
  },
  {
    versionId: 'prd-shouhu-ci-v2.0',
    reviewed: true,
    cells: {
      insured_event: ['初次罹患重大傷病', '', '初次經診斷確定罹患條款所列重大傷病', 5, 6],
      benefit_type: ['一次給付', '', '符合條件時一次給付保險金', 6, 8],
      benefit_amount: [1000000, '元／次', '依保險金額一次給付（示範保額 100 萬元）', 6, 8],
      waiting_period: [90, '日', '契約生效日起 90 日', 4, 5],
      survival_period: [30, '日', '診斷確定後生存 30 日', 7, 9],
      exclusion: ['既往症、先天性疾病', UNIT_LIST, '投保前已存在的疾病及先天性疾病', 12, 14],
      required_evidence: ['診斷證明書、病理報告', UNIT_LIST, '診斷證明書及病理或檢查報告', 18, 17],
      renewal_limit: ['終身', '', '終身保障', 20, 19],
    },
  },
  {
    versionId: 'prd-pingan-acc-v2.3',
    reviewed: true,
    cells: {
      insured_event: ['意外傷害事故', '', '非由疾病引起的外來突發事故', 5, 4],
      benefit_type: ['定額給付', '', '依失能等級或身故給付', 6, 5],
      benefit_amount: [1000000, '元／次', '依保險金額及失能等級比例給付（示範保額 100 萬元）', 6, 5],
      waiting_period: NA,
      survival_period: NA,
      exclusion: ['故意行為、酒駕、戰爭', UNIT_LIST, '故意行為、酒後駕車、戰爭', 12, 8],
      required_evidence: ['診斷證明書、意外事故證明', UNIT_LIST, '診斷證明書及意外傷害事故證明文件', 18, 11],
      renewal_limit: [75, '歲', '續保至 75 歲', 20, 12],
    },
  },
  // Not reviewed: every item of these versions is shown as 未知.
  { versionId: 'prd-qinghao-cancer-v4.1', reviewed: false, cells: { waiting_period: [90, '日', '契約生效日起 90 日', 4, 5] } },
  { versionId: 'prd-changle-ltc-v1.0', reviewed: false, cells: { benefit_type: ['分期給付', '', '符合長期照顧狀態時分期給付', 6, 7] } },
];
