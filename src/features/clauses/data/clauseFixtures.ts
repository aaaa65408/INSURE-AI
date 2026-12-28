import type { Clause } from '@features/clauses/domain/clauseModels';

export interface WordingParams {
  waiting: string;
  scope: string;
  benefit: string;
  limit: string;
  surgery: string;
  exclusions: string;
  documents: string;
  renewal: string;
}

export interface DocumentFixture {
  versionId: string;
  productId: string;
  productName: string;
  companyName: string;
  versionLabel: string;
  verified: boolean;
  restricted: boolean;
  kind: keyof typeof WORDING;
}

/** Sample wording per product type. Written for this demo; not any insurer's real clauses. */
export const WORDING = {
  medical: {
    waiting: '本契約生效日起三十日為等待期間。被保險人於等待期間內發生的疾病，本公司不負給付保險金的責任；但因意外傷害事故所致者，不受等待期間的限制。',
    scope: '被保險人於本契約有效期間內，因疾病或意外傷害事故，經醫師診斷必須住院治療者，本公司依本契約約定給付保險金。',
    benefit: '被保險人住院治療時，本公司按其實際住院日數，依保險單所載的住院日額給付住院醫療保險金。',
    limit: '同一次住院的給付日數以三百六十五日為限。出院後十四日內因同一疾病再次住院者，視為同一次住院。',
    surgery: '被保險人住院期間接受手術治療，且該手術列於本契約所附手術項目表者，本公司按表列倍數給付手術醫療保險金。',
    exclusions: '被保險人因下列原因所致的住院或手術，本公司不負給付責任：一、投保前已存在的疾病。二、美容手術及外科整型。三、懷孕、流產或分娩及其併發症。',
    documents: '受益人申領保險金時，應檢具下列文件：一、保險金申請書。二、醫療診斷書或住院證明。三、住院收據。四、接受手術者，另檢具手術紀錄。',
    renewal: '本契約保險期間為一年，期滿時要保人得交付續保保險費使契約繼續有效，本公司保證續保至保險單所載年齡。',
  },
  reimbursement: {
    waiting: '本附約生效日起三十日為等待期間。等待期間內發生的疾病不在保障範圍內；意外傷害事故不受此限。',
    scope: '被保險人於本附約有效期間內因疾病或意外傷害住院診療時，本公司依本附約約定給付保險金。',
    benefit: '本公司就被保險人住院期間實際支出的醫療費用，於保險單所載每次住院醫療費用限額內給付實支實付保險金。',
    limit: '已由全民健康保險給付的部分不在給付範圍內。以副本或影本收據申請時，依約定比例給付。',
    surgery: '被保險人住院或門診接受手術者，本公司就實際支出的手術費用，於每次手術費用限額內給付。',
    exclusions: '下列情形不在保障範圍內：一、投保前已存在的疾病。二、美容手術。三、懷孕、流產或分娩。',
    documents: '申請保險金時應檢具：一、保險金申請書。二、醫療診斷書。三、醫療費用收據正本及費用明細。',
    renewal: '本附約保險期間為一年，本公司保證續保至保險單所載年齡。',
  },
  critical: {
    waiting: '本契約生效日起九十日為等待期間。被保險人於等待期間內經診斷確定罹患本契約所約定的疾病者，本公司不負給付責任，並無息退還已繳保險費。',
    scope: '被保險人於本契約有效期間內，初次經醫師診斷確定罹患本契約約定的重大傷病或癌症者，本公司依約定給付保險金。',
    benefit: '被保險人符合前條約定者，本公司按保險金額一次給付保險金，本項給付以一次為限。',
    limit: '被保險人須於診斷確定後生存達三十日，本公司始負給付責任。',
    surgery: '本契約不提供手術醫療保險金。',
    exclusions: '下列情形不在保障範圍內：一、投保前已存在的疾病。二、先天性疾病。三、要保人或被保險人的故意行為。',
    documents: '申請保險金時應檢具：一、保險金申請書。二、診斷證明書。三、病理組織檢查報告或相關檢查報告。',
    renewal: '本契約為終身保障，於被保險人身故或給付保險金後終止。',
  },
  accident: {
    waiting: '本契約不設等待期間，自契約生效日起即負保險責任。',
    scope: '被保險人於本契約有效期間內，因遭受意外傷害事故致其身體蒙受傷害而失能或死亡時，本公司依約定給付保險金。意外傷害事故指非由疾病引起的外來突發事故。',
    benefit: '被保險人自意外傷害事故發生之日起一百八十日以內致成失能者，本公司按保險金額及失能等級比例給付失能保險金。',
    limit: '失能保險金與身故保險金的累計給付金額，以保險金額為限。',
    surgery: '本契約不提供手術醫療保險金。',
    exclusions: '下列原因所致的事故不在保障範圍內：一、要保人或被保險人的故意行為。二、飲酒後駕駛，吐氣酒精濃度超過法令標準。三、戰爭、內亂。',
    documents: '申請保險金時應檢具：一、保險金申請書。二、診斷證明書。三、意外傷害事故證明文件。',
    renewal: '本契約保險期間為一年，期滿得續保至保險單所載年齡。',
  },
} satisfies Record<string, WordingParams>;

const row = (
  productId: string,
  productName: string,
  companyName: string,
  kind: DocumentFixture['kind'],
  versions: [label: string, verified: boolean, restricted?: boolean][],
): DocumentFixture[] =>
  versions.map(([versionLabel, verified, restricted = false]) => ({
    versionId: `${productId}-${versionLabel}`,
    productId,
    productName,
    companyName,
    versionLabel,
    verified,
    restricted,
    kind,
  }));

export const DOCUMENTS: DocumentFixture[] = [
  ...row('prd-anxin-med', '安心久久住院醫療', '國泰和人壽', 'medical', [['v1.0', true], ['v2.0', true], ['v3.2', true]]),
  ...row('prd-shouhu-ci', '守護一生重大傷病', '新光安泰人壽', 'critical', [['v1.0', true], ['v2.0', true]]),
  ...row('prd-lehuo-reimb', '樂活實支實付附約', '富達康人壽', 'reimbursement', [['v1.3', true], ['v1.4', true]]),
  ...row('prd-qinghao-cancer', '晴好癌症終身險', '遠和人壽', 'critical', [['v4.0', true], ['v4.1', false]]),
  ...row('prd-pingan-acc', '平安意外傷害險', '國泰和人壽', 'accident', [['v2.2', false], ['v2.3', true]]),
  ...row('prd-anxin-cancer-old', '安心守護癌症險', '富達康人壽', 'critical', [['v1.2', true]]),
  ...row('prd-changle-ltc', '長樂長期照顧險', '新光安泰人壽', 'medical', [['v1.0', true, true]]),
  ...row('prd-kangjian-med', '康健終身醫療險', '遠和人壽', 'medical', [['v2.0', true], ['v2.1', true]]),
];

export const PAGE_COUNT = 24;

/** Clause numbers and pages are the same in every sample document, so citations line up. */
export function buildClauses(wording: WordingParams): Clause[] {
  const clause = (no: number, title: string, text: string, pageNumber: number): Clause => ({
    id: `c${no}`,
    code: `第 ${no} 條`,
    title,
    text,
    pageNumber,
  });
  return [
    clause(1, '保險契約的構成', '本保險單條款、附著的要保書、批註及其他約定書，均為本保險契約的構成部分。本契約的解釋，應探求契約當事人的真意；如有疑義時，以作有利於被保險人的解釋為原則。', 2),
    clause(2, '名詞定義', '本契約所稱「疾病」，指被保險人自本契約生效日起所發生的疾病。所稱「住院」，指被保險人經醫師診斷其疾病或傷害必須入住醫院，且正式辦理住院手續並確實在醫院接受診療者。', 3),
    clause(4, '等待期間', wording.waiting, 5),
    clause(5, '保險範圍', wording.scope, 6),
    clause(6, '保險金的給付', wording.benefit, 7),
    clause(7, '給付限制', wording.limit, 8),
    clause(8, '手術醫療保險金', wording.surgery, 9),
    clause(12, '除外責任', wording.exclusions, 12),
    clause(18, '理賠申請文件', wording.documents, 15),
    clause(20, '續保與契約終止', wording.renewal, 17),
  ];
}
