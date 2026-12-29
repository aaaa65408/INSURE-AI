// Checks every file under data/ against the shared format. Run in CI and before a commit.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP_KINDS, BUNDLED_DIR, DATA_DIR, SCHEMA_VERSION, dataPath, listJsonFiles, readJson, sha256 } from './lib.mjs';

const errors = [];
const fail = (where, text) => errors.push(`${where}: ${text}`);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const VERIFICATION = ['official_source', 'verified', 'pending_review', 'unverified', 'sample'];
const ENUMS = {
  sector: ['life', 'non_life', 'reinsurance', 'unknown'],
  salesStatus: ['active', 'discontinued', 'unknown', 'open', 'closed', 'suspended', 'withdrawn'],
  reviewStatus: ['pending_review', 'reviewed', 'conflict', 'rejected'],
  documentType: ['policy_wording', 'application_form', 'benefit_schedule', 'other'],
  gapStatus: ['unknown', 'not_found_after_search', 'not_applicable', 'conflicting_sources'],
  access: ['automated', 'manual_required', 'not_checked'],
};
const REQUIRED = {
  companies: ['id', 'name', 'sector', 'verification', 'lastUpdated'],
  products: ['id', 'companyId', 'productName', 'categoryCode', 'salesStatus', 'verification', 'lastUpdated'],
  'historical-products': ['productId', 'productVersionId', 'versionLabel', 'salesStatus', 'reviewStatus', 'verification', 'lastUpdated'],
  clauses: ['id', 'productId', 'productVersionId', 'title', 'documentType', 'verification', 'lastUpdated'],
  categories: ['id', 'code', 'name'],
};
const DATE_FIELDS = ['lastUpdated', 'announcedDate', 'effectiveDate', 'firstMarketDate', 'lastMarketDate', 'salesStartDate', 'salesEndDate', 'wordingEffectiveFrom', 'wordingEffectiveTo', 'publicationDate'];
const URL_FIELDS = ['sourceUrl', 'officialPdfUrl'];
// Public data only: none of these may ever appear in a record.
const PRIVATE_KEYS = /^(nationalId|idNumber|policyNumber|policyholder.*|insured.*|customer.*|birth.*|medicalRecord.*)$/i;

const byKind = Object.fromEntries(Object.keys(REQUIRED).map((kind) => [kind, []]));
const gaps = [];
for (const kind of APP_KINDS) {
  for (const full of listJsonFiles(join(DATA_DIR, kind))) {
    const where = dataPath(full);
    const file = readJson(full);
    if (file.schemaVersion !== SCHEMA_VERSION) fail(where, `schemaVersion must be ${SCHEMA_VERSION}`);
    if (!REQUIRED[file.kind]) { fail(where, `unknown kind "${file.kind}"`); continue; }
    if (!['official', 'sample'].includes(file.recordKind)) fail(where, 'recordKind must be official or sample');
    if (!DATE.test(file.updatedAt ?? '')) fail(where, 'updatedAt must be YYYY-MM-DD');
    if (!Array.isArray(file.records)) { fail(where, 'records must be a list'); continue; }
    file.records.forEach((record, index) => {
      const at = `${where}#${index}`;
      for (const key of REQUIRED[file.kind]) if (record[key] === undefined || record[key] === null || record[key] === '') fail(at, `missing ${key}`);
      for (const key of Object.keys(record)) if (PRIVATE_KEYS.test(key)) fail(at, `private field "${key}" is not allowed in public data`);
      for (const key of DATE_FIELDS) if (record[key] != null && !DATE.test(record[key])) fail(at, `${key} must be YYYY-MM-DD`);
      for (const key of URL_FIELDS) if (record[key] != null && !/^https:\/\//.test(record[key])) fail(at, `${key} must be an https address`);
      if (record.verification && !VERIFICATION.includes(record.verification)) fail(at, `verification "${record.verification}"`);
      if ((record.verification === 'sample') !== (file.recordKind === 'sample') && file.kind !== 'categories') fail(at, 'sample records live only in files marked recordKind "sample"');
      if (file.recordKind === 'official' && file.kind !== 'categories' && !record.sourceUrl) fail(at, 'official records need sourceUrl');
      for (const [key, list] of [['sector', ENUMS.sector], ['salesStatus', ENUMS.salesStatus], ['reviewStatus', ENUMS.reviewStatus], ['documentType', ENUMS.documentType]])
        if (record[key] != null && !list.includes(record[key])) fail(at, `${key} "${record[key]}"`);
      byKind[file.kind].push(record);
    });
    for (const gap of file.gaps ?? []) {
      if (!ENUMS.gapStatus.includes(gap.status)) fail(where, `gap status "${gap.status}"`);
      gaps.push(gap);
    }
  }
}

const unique = (kind, key) => {
  const seen = new Set();
  for (const record of byKind[kind]) {
    if (seen.has(record[key])) fail(kind, `duplicate ${key} ${record[key]}`);
    seen.add(record[key]);
  }
  return seen;
};
const companyIds = unique('companies', 'id');
const productIds = unique('products', 'id');
const versionIds = unique('historical-products', 'productVersionId');
unique('clauses', 'id');
const categoryCodes = unique('categories', 'code');
for (const product of byKind.products) {
  if (!companyIds.has(product.companyId)) fail('products', `${product.id}: unknown companyId ${product.companyId}`);
  if (!categoryCodes.has(product.categoryCode)) fail('products', `${product.id}: unknown categoryCode ${product.categoryCode}`);
}
for (const version of byKind['historical-products']) if (!productIds.has(version.productId)) fail('historical-products', `${version.productVersionId}: unknown productId`);
for (const gap of gaps) if (!productIds.has(gap.productId)) fail('historical-products', `gap for unknown product ${gap.productId}`);
for (const document of byKind.clauses) if (!versionIds.has(document.productVersionId)) fail('clauses', `${document.id}: unknown productVersionId`);

const sources = readJson(join(DATA_DIR, 'sources', 'sources.json')).records;
const sourceIds = new Set(sources.map((source) => source.id));
for (const source of sources) if (!ENUMS.access.includes(source.access?.method)) fail('sources', `${source.id}: access.method`);
for (const kind of Object.keys(byKind)) for (const record of byKind[kind]) if (record.sourceId && !sourceIds.has(record.sourceId)) fail(kind, `unknown sourceId ${record.sourceId}`);

const manifest = readJson(join(DATA_DIR, 'manifest.json'));
const listed = new Map(manifest.files.map((file) => [file.path, file.sha256]));
const actual = APP_KINDS.flatMap((kind) => listJsonFiles(join(DATA_DIR, kind)));
if (actual.length !== listed.size) fail('manifest.json', 'file list is out of date; run `npm run data:manifest`');
for (const full of actual) if (listed.get(dataPath(full)) !== sha256(readFileSync(full, 'utf8'))) fail('manifest.json', `${dataPath(full)} changed; run \`npm run data:manifest\``);

for (const full of [...actual, join(DATA_DIR, 'manifest.json')]) {
  let copy = null;
  try { copy = readFileSync(join(BUNDLED_DIR, dataPath(full)), 'utf8'); } catch { /* missing */ }
  if (copy !== readFileSync(full, 'utf8')) fail('public/public-data', `${dataPath(full)} is out of date; run \`npm run data:manifest\``);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`data ok: ${byKind.companies.length} companies, ${byKind.products.length} products, ${byKind['historical-products'].length} versions, ${byKind.clauses.length} clause documents, ${sources.length} sources`);
