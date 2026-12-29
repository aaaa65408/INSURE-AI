// Builds data/companies/official.json from the government open-data list of insurers
// (保險公司基本資料(含分公司), 金管會保險局, Open Government Data License v1).
// Head offices only; branches are skipped. If the source refuses or changes shape,
// the existing file is left untouched and the script exits with a note.
import { join } from 'node:path';
import { DATA_DIR, SCHEMA_VERSION, politeFetch, readJson, today, writeJson } from './lib.mjs';

const SOURCE_ID = 'tii-open-data-k106';
const sources = readJson(join(DATA_DIR, 'sources', 'sources.json')).records;
const source = sources.find((item) => item.id === SOURCE_ID);
const SECTOR = { 1: 'life', 2: 'non_life', 3: 'reinsurance' };
const EXPECTED = ['機構代碼', '機構類別', '分公司代碼', '機構中文名稱', '機構英文名稱', '機構地址', '電話', '統一編號', '公告日期'];

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const isoDate = (value) => (/^\d{8}$/.test(value) ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6)}` : null);

const response = await politeFetch(source.machineReadableUrl);
if (!response.ok) {
  console.log(`companies: source not reachable (status ${response.status} ${response.error ?? ''}); file left unchanged`);
  process.exit(0);
}
const rows = parseCsv(response.body.replace(/^\uFEFF/, ''));
if (EXPECTED.some((name, index) => rows[0]?.[index]?.trim() !== name)) {
  console.log('companies: the source columns changed; needs a person to look. File left unchanged.');
  process.exit(0);
}
const records = rows
  .slice(1)
  // Head office rows have no branch code and carry the company's tax ID; some branch rows also lack a branch code.
  .filter((row) => row.length >= 9 && !row[2].trim() && row[3].trim() && row[7].trim())
  .filter((row, index, all) => all.findIndex((other) => other[0].trim() === row[0].trim()) === index)
  .map((row) => ({
    id: `co-${row[0].trim()}`,
    officialCode: row[0].trim(),
    name: row[3].trim(),
    englishName: row[4].trim() || null,
    sector: SECTOR[row[1].trim()] ?? 'unknown',
    address: row[5].trim() || null,
    phone: row[6].trim() || null,
    announcedDate: isoDate(row[8].trim()),
    sourceId: SOURCE_ID,
    sourceUrl: source.url,
    verification: 'official_source',
  }))
  .sort((a, b) => a.officialCode.localeCompare(b.officialCode));

if (records.length < 20) {
  console.log(`companies: only ${records.length} head offices found, which looks wrong. File left unchanged.`);
  process.exit(0);
}
const path = join(DATA_DIR, 'companies', 'official.json');
let previous = null;
try { previous = readJson(path); } catch { /* first run */ }
const same = previous && JSON.stringify(previous.records.map(({ lastUpdated: _, ...rest }) => rest)) === JSON.stringify(records);
if (same) {
  console.log(`companies: no change (${records.length} head offices)`);
} else {
  const stamp = today();
  writeJson(path, {
    schemaVersion: SCHEMA_VERSION,
    kind: 'companies',
    recordKind: 'official',
    updatedAt: stamp,
    note: '依官方開放資料原樣收錄總公司列，未經本專案逐筆核對；可能包含已合併、更名或退場的公司，以主管機關最新公告為準。',
    records: records.map((record) => ({ ...record, lastUpdated: stamp })),
  });
  console.log(`companies: wrote ${records.length} head offices`);
}
