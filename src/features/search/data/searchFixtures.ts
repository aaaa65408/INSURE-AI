import type { ConceptHit, ProductHit, SearchEvidence } from '@features/search/domain/searchModels';

const SOURCE = '示範資料';

type ProductRow = [id: string, name: string, company: string, version: string, from: string, to: string | null, discontinued: boolean, verified: boolean, keywords: string];

const PRODUCT_ROWS: ProductRow[] = [
  ['prd-anxin-med', '安心久久住院醫療', '國泰和人壽', 'v3.2', '2022-01-01', null, false, true, '醫療 住院 日額'],
  ['prd-shouhu-ci', '守護一生重大傷病', '新光安泰人壽', 'v2.0', '2020-09-01', null, false, true, '重疾 重大傷病'],
  ['prd-lehuo-reimb', '樂活實支實付附約', '富達康人壽', 'v1.4', '2021-04-01', null, false, true, '實支實付 醫療 住院'],
  ['prd-qinghao-cancer', '晴好癌症終身險', '遠和人壽', 'v4.1', '2023-03-01', null, false, false, '癌症 終身'],
  ['prd-pingan-acc', '平安意外傷害險', '國泰和人壽', 'v2.3', '2021-01-01', null, false, true, '意外 傷害 失能'],
  ['prd-anxin-cancer-old', '安心守護癌症險', '富達康人壽', 'v1.2', '2012-06-01', '2019-12-31', true, true, '癌症 停售'],
  ['prd-changle-ltc', '長樂長期照顧險', '新光安泰人壽', 'v1.0', '2020-01-01', null, false, true, '長照 長期照顧'],
  ['prd-kangjian-med', '康健終身醫療險', '遠和人壽', 'v2.1', '2021-07-01', null, false, true, '醫療 住院 終身'],
];

export const PRODUCT_INDEX: { hit: ProductHit; text: string }[] = PRODUCT_ROWS.map(
  ([productId, productName, companyName, versionLabel, effectiveFrom, effectiveTo, discontinued, verified, keywords]) => ({
    hit: { productId, productName, companyName, versionLabel, effectiveFrom, effectiveTo, discontinued, verified, sourceLabel: SOURCE },
    text: `${productName} ${companyName} ${keywords}`,
  }),
);

type ClauseRow = [productIndex: number, clauseNo: number, title: string, page: number, excerpt: string];

/** Clause numbers and pages follow the sample wording used by the clause reader. */
const CLAUSE_ROWS: ClauseRow[] = [
  [0, 4, '等待期間', 5, '本契約生效日起三十日為等待期間。被保險人於等待期間內發生的疾病，本公司不負給付保險金的責任…'],
  [0, 6, '保險金的給付', 7, '被保險人住院治療時，本公司按其實際住院日數，依保險單所載的住院日額給付住院醫療保險金。'],
  [0, 8, '手術醫療保險金', 9, '被保險人住院期間接受手術治療，且該手術列於本契約所附手術項目表者，按表列倍數給付…'],
  [0, 12, '除外責任', 12, '投保前已存在的疾病、美容手術及外科整型、懷孕、流產或分娩及其併發症。'],
  [2, 6, '保險金的給付', 7, '就被保險人住院期間實際支出的醫療費用，於每次住院醫療費用限額內給付實支實付保險金。'],
  [2, 7, '給付限制', 8, '已由全民健康保險給付的部分不在給付範圍內。以副本或影本收據申請時，依約定比例給付。'],
  [3, 4, '等待期間', 5, '本契約生效日起九十日為等待期間。等待期間內經診斷確定罹患癌症者，本公司不負給付責任…'],
  [1, 7, '給付限制', 8, '被保險人須於診斷確定後生存達三十日，本公司始負給付責任。'],
  [1, 5, '保險範圍', 6, '初次經醫師診斷確定罹患本契約約定的重大傷病者，本公司依約定給付保險金。'],
  [4, 12, '除外責任', 12, '要保人或被保險人的故意行為；飲酒後駕駛；戰爭、內亂。'],
];

export const CLAUSE_INDEX: { hit: SearchEvidence; text: string }[] = CLAUSE_ROWS.map(([productIndex, clauseNo, title, page, excerpt]) => {
  const product = PRODUCT_INDEX[productIndex].hit;
  const versionId = `${product.productId}-${product.versionLabel}`;
  return {
    hit: {
      clauseId: `c${clauseNo}`,
      clauseCode: `第 ${clauseNo} 條`,
      clauseTitle: title,
      excerpt,
      documentId: `doc-${versionId}`,
      documentTitle: `保單條款（${product.versionLabel}）`,
      productId: product.productId,
      productName: product.productName,
      companyName: product.companyName,
      versionId,
      versionLabel: product.versionLabel ?? '',
      pageNumber: page,
      verified: product.verified,
      effectiveFrom: product.effectiveFrom ?? undefined,
      effectiveTo: product.effectiveTo ?? undefined,
    },
    text: `${product.productName} ${title} ${excerpt}`,
  };
});

type ConceptRow = [id: string, name: string, type: ConceptHit['type'], aliases: string[], codes: string[], verified: boolean];

const CONCEPT_ROWS: ConceptRow[] = [
  ['mc-appendicitis', '急性闌尾炎', 'disease', ['盲腸炎'], ['K35.80', 'K35.2'], true],
  ['mc-ami', '急性心肌梗塞', 'disease', ['心肌梗塞', 'AMI'], ['I21.9', 'I21.4'], true],
  ['mc-stroke', '腦中風', 'disease', ['中風', '腦血管意外'], ['I63.9', 'I61.9'], true],
  ['mc-cataract', '白內障', 'disease', ['老年性白內障'], ['H25.9'], true],
  ['mc-breast-cancer', '乳癌', 'disease', ['乳房惡性腫瘤'], ['C50.919'], false],
  ['mp-appendectomy', '闌尾切除術', 'procedure', ['盲腸切除', '割盲腸'], ['0DTJ4ZZ', '0DTJ0ZZ'], true],
];

export const CONCEPT_INDEX: { hit: Omit<ConceptHit, 'matchedName'>; names: string[] }[] = CONCEPT_ROWS.map(
  ([conceptId, name, type, aliases, codes, verified]) => ({
    hit: { conceptId, name, type, codes, verified, sourceLabel: SOURCE },
    names: [name, ...aliases, ...codes],
  }),
);
