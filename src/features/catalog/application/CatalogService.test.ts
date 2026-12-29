import { describe, expect, it } from 'vitest';
import { CatalogService } from './CatalogService';
import { buildDataset } from '../data/catalogDataset';
import { PublicCatalogRepository } from '../data/PublicCatalogRepository';

// The files shipped in the repository's data/ folder: the same ones the app downloads.
const files = import.meta.glob<{ kind: string; records: unknown[] }>(
  ['/data/companies/*.json', '/data/products/*.json', '/data/historical-products/*.json', '/data/clauses/*.json'],
  { eager: true, import: 'default' },
);
const dataset = buildDataset(Object.values(files));
const repository = new PublicCatalogRepository(async () => dataset);
const service = new CatalogService(repository, repository);

describe('CatalogService on the public data files', () => {
  it('searches by product code and by insurer name', async () => {
    expect((await service.search({ keyword: 'AXM' }, 0)).items.map((item) => item.productName)).toEqual(['安心久久住院醫療']);
    expect((await service.search({ keyword: '遠和' }, 0)).total).toBe(2);
  });

  it('filters discontinued products', async () => {
    const page = await service.search({ status: 'discontinued' }, 0);
    expect(page.items.map((item) => item.productName)).toEqual(['安心守護癌症險']);
  });

  it('covers the four date-lookup outcomes', async () => {
    const lookup = (id: string, date: string) => service.findApplicableVersion(id, 'contract_start', date);
    expect((await lookup('prd-anxin-med', '2019-03-01')).selected?.versionLabel).toBe('v2.0');
    expect((await lookup('prd-lehuo-reimb', '2021-05-01')).status).toBe('ambiguous');
    expect((await lookup('prd-pingan-acc', '2019-03-01')).status).toBe('unresolved');
    expect((await lookup('prd-qinghao-cancer', '2020-01-01')).status).toBe('conflict');
  });

  it('returns null for an unknown product instead of inventing one', async () => {
    expect(await service.loadOverview('does-not-exist')).toBeNull();
  });

  it('lists the official insurers and keeps sample records marked as samples', async () => {
    const { companies } = await service.loadFilters();
    const official = companies.filter((company) => !company.sample);
    expect(official.length).toBeGreaterThan(20);
    expect(official.map((company) => company.name)).toContain('國泰人壽保險股份有限公司');
    expect((await service.search({ companyName: '國泰人壽保險股份有限公司' }, 0)).total).toBe(0);
    const page = await service.search({}, 0);
    expect(page.items.every((item) => item.sample && item.sourceLabel === '示範資料')).toBe(true);
    expect((await service.loadOverview('prd-anxin-med'))?.detail.source.sample).toBe(true);
  });
});
