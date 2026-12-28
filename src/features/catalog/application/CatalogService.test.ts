import { describe, expect, it } from 'vitest';
import { CatalogService } from './CatalogService';
import { MockCatalogRepository } from '../data/MockCatalogRepository';

const repository = new MockCatalogRepository();
const service = new CatalogService(repository, repository);

describe('CatalogService with the sample catalogue', () => {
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
});
