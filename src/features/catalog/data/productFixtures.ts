import type { CategoryOption, CompanyOption, ProductDetail } from '@features/catalog/domain/catalogModels';

/** Sample catalogue with fictional insurers. Used only when the API is not configured. */
export const COMPANIES: CompanyOption[] = [
  { id: 'co-guotaihe', name: '國泰和人壽' },
  { id: 'co-xinguang-antai', name: '新光安泰人壽' },
  { id: 'co-fudakang', name: '富達康人壽' },
  { id: 'co-yuanhe', name: '遠和人壽' },
];

export const CATEGORIES: CategoryOption[] = [
  { id: 'cat-med', code: 'MED', name: '醫療' },
  { id: 'cat-ci', code: 'CI', name: '重疾' },
  { id: 'cat-reimb', code: 'REIMB', name: '實支' },
  { id: 'cat-cancer', code: 'CANCER', name: '癌症' },
  { id: 'cat-acc', code: 'ACC', name: '意外' },
  { id: 'cat-ltc', code: 'LTC', name: '長照' },
];

const company = (index: number) => COMPANIES[index];
const category = (code: string) => CATEGORIES.find((item) => item.code === code) ?? CATEGORIES[0];

export interface ProductFixture extends ProductDetail {
  readonly currentVersionLabel: string | null;
}

export const PRODUCTS: ProductFixture[] = [
  {
    id: 'prd-anxin-med',
    productName: '安心久久住院醫療',
    productCode: 'AXM',
    status: 'active',
    firstMarketDate: '2015-01-01',
    lastMarketDate: null,
    company: company(0),
    category: category('MED'),
    currentVersionLabel: 'v3.2',
  },
  {
    id: 'prd-shouhu-ci',
    productName: '守護一生重大傷病',
    productCode: 'SHC',
    status: 'active',
    firstMarketDate: '2017-03-01',
    lastMarketDate: null,
    company: company(1),
    category: category('CI'),
    currentVersionLabel: 'v2.0',
  },
  {
    id: 'prd-lehuo-reimb',
    productName: '樂活實支實付附約',
    productCode: 'LHR',
    status: 'active',
    firstMarketDate: '2019-01-01',
    lastMarketDate: null,
    company: company(2),
    category: category('REIMB'),
    currentVersionLabel: 'v1.4',
  },
  {
    id: 'prd-qinghao-cancer',
    productName: '晴好癌症終身險',
    productCode: 'QHC',
    status: 'active',
    firstMarketDate: '2019-05-01',
    lastMarketDate: null,
    company: company(3),
    category: category('CANCER'),
    currentVersionLabel: 'v4.1',
  },
  {
    id: 'prd-pingan-acc',
    productName: '平安意外傷害險',
    productCode: 'PAA',
    status: 'active',
    firstMarketDate: '2018-02-01',
    lastMarketDate: null,
    company: company(0),
    category: category('ACC'),
    currentVersionLabel: 'v2.3',
  },
  {
    id: 'prd-anxin-cancer-old',
    productName: '安心守護癌症險',
    productCode: 'AGC',
    status: 'discontinued',
    firstMarketDate: '2012-06-01',
    lastMarketDate: '2019-12-31',
    company: company(2),
    category: category('CANCER'),
    currentVersionLabel: 'v1.2',
  },
  {
    id: 'prd-changle-ltc',
    productName: '長樂長期照顧險',
    productCode: null,
    status: 'active',
    firstMarketDate: '2020-01-01',
    lastMarketDate: null,
    company: company(1),
    category: category('LTC'),
    currentVersionLabel: 'v1.0',
  },
  {
    id: 'prd-kangjian-med',
    productName: '康健終身醫療險',
    productCode: 'KJM',
    status: 'active',
    firstMarketDate: '2016-01-01',
    lastMarketDate: null,
    company: company(3),
    category: category('MED'),
    currentVersionLabel: 'v2.1',
  },
];
