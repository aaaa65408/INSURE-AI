import type {
  HistoricalProductVersion,
  HistoricalReviewStatus,
  ProductHistoryGap,
  SalesStatus,
} from '@features/catalog/domain/historicalVersion';

type Row = [label: string, from: string, to: string | null, sales: SalesStatus, review: HistoricalReviewStatus, ref: string | null];

const build = (productId: string, rows: Row[]): HistoricalProductVersion[] =>
  rows.map(([label, from, to, salesStatus, reviewStatus, ref]) => ({
    productId,
    productVersionId: `${productId}-${label}`,
    versionLabel: label,
    salesStartDate: from,
    salesEndDate: to ?? undefined,
    wordingEffectiveFrom: from,
    wordingEffectiveTo: to ?? undefined,
    publicationDate: from,
    regulatoryReference: ref ?? undefined,
    salesStatus,
    reviewStatus,
  }));

/** Sample version history. Each product shows one of the four date-lookup outcomes. */
export const VERSIONS: HistoricalProductVersion[] = [
  ...build('prd-anxin-med', [
    ['v1.0', '2015-01-01', '2018-06-30', 'closed', 'reviewed', '示範備查字第 104001 號'],
    ['v2.0', '2018-07-01', '2021-12-31', 'closed', 'reviewed', '示範備查字第 107015 號'],
    ['v3.2', '2022-01-01', null, 'open', 'reviewed', '示範備查字第 110142 號'],
  ]),
  ...build('prd-shouhu-ci', [
    ['v1.0', '2017-03-01', '2020-08-31', 'closed', 'reviewed', '示範備查字第 106020 號'],
    ['v2.0', '2020-09-01', null, 'open', 'reviewed', '示範備查字第 109077 號'],
  ]),
  // v1.3 and v1.4 overlap from 2021-04-01 to 2021-06-30: the lookup must not choose.
  ...build('prd-lehuo-reimb', [
    ['v1.3', '2019-01-01', '2021-06-30', 'closed', 'reviewed', '示範備查字第 108003 號'],
    ['v1.4', '2021-04-01', null, 'open', 'reviewed', '示範備查字第 110031 號'],
  ]),
  // Two sources give different effective dates for v4.1: needs a human.
  ...build('prd-qinghao-cancer', [
    ['v4.0', '2019-05-01', '2023-02-28', 'closed', 'reviewed', '示範備查字第 108050 號'],
    ['v4.1', '2023-03-01', null, 'open', 'conflict', null],
  ]),
  // v2.2 is not reviewed yet, so dates before 2021 find no applicable version.
  ...build('prd-pingan-acc', [
    ['v2.2', '2018-02-01', '2020-12-31', 'closed', 'pending_review', null],
    ['v2.3', '2021-01-01', null, 'open', 'reviewed', '示範備查字第 109120 號'],
  ]),
  ...build('prd-anxin-cancer-old', [['v1.2', '2012-06-01', '2019-12-31', 'closed', 'reviewed', null]]),
  ...build('prd-changle-ltc', [['v1.0', '2020-01-01', null, 'open', 'reviewed', '示範備查字第 108160 號']]),
  ...build('prd-kangjian-med', [
    ['v2.0', '2016-01-01', '2021-06-30', 'closed', 'reviewed', '示範備查字第 104200 號'],
    ['v2.1', '2021-07-01', null, 'open', 'reviewed', '示範備查字第 110066 號'],
  ]),
];

export const GAPS: ProductHistoryGap[] = [
  {
    productId: 'prd-anxin-cancer-old',
    productVersionId: 'prd-anxin-cancer-old-v1.2',
    fieldKey: 'regulatoryReference',
    status: 'not_found_after_search',
    searchNotes: '已查詢公開商品資訊，未找到備查文號。',
    lastCheckedAt: '2026-01-12',
  },
  { productId: 'prd-changle-ltc', fieldKey: 'productCode', status: 'unknown' },
  { productId: 'prd-changle-ltc', fieldKey: 'lastMarketDate', status: 'not_applicable', searchNotes: '商品仍在銷售中。' },
  {
    productId: 'prd-qinghao-cancer',
    productVersionId: 'prd-qinghao-cancer-v4.1',
    fieldKey: 'wordingEffectiveFrom',
    status: 'conflicting_sources',
    searchNotes: '兩份來源的條款生效日不同（2023/03/01 與 2023/04/01）。',
    lastCheckedAt: '2026-02-03',
  },
  {
    productId: 'prd-pingan-acc',
    productVersionId: 'prd-pingan-acc-v2.2',
    fieldKey: 'regulatoryReference',
    status: 'unknown',
  },
];

/** Documents whose full text may not be shown because of licence terms. */
export const LICENSE_RESTRICTED_VERSIONS = new Set(['prd-changle-ltc-v1.0']);
