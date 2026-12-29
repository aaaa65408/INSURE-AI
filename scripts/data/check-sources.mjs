// Looks at each registered official source and records what happened.
// It only reads public pages, obeys robots.txt, and never works around a refusal,
// a login or a CAPTCHA: those sources are reported as needing a person.
// It does not edit product data; a changed page is a prompt for manual review.
import { join } from 'node:path';
import { DATA_DIR, SCHEMA_VERSION, politeFetch, readJson, robotsDisallows, sha256, today, writeJson } from './lib.mjs';

const sources = readJson(join(DATA_DIR, 'sources', 'sources.json')).records;
const latestPath = join(DATA_DIR, 'updates', 'latest.json');
let previous = [];
try { previous = readJson(latestPath).results; } catch { /* first run */ }
const before = new Map(previous.map((item) => [item.sourceId, item]));

const results = [];
for (const source of sources) {
  const url = source.machineReadableUrl ?? source.url;
  const base = { sourceId: source.id, url };
  if (source.access.method !== 'automated' || !url) {
    results.push({ ...base, outcome: 'manual_required', httpStatus: null, contentSha256: null, note: source.access.reason });
    continue;
  }
  if (await robotsDisallows(url)) {
    results.push({ ...base, outcome: 'robots_disallowed', httpStatus: null, contentSha256: null, note: 'robots.txt 不允許讀取，需人工取得。' });
    continue;
  }
  const response = await politeFetch(url);
  if (!response.ok) {
    const refused = [401, 403, 429].includes(response.status);
    results.push({
      ...base,
      outcome: refused ? 'blocked' : 'unreachable',
      httpStatus: response.status || null,
      contentSha256: before.get(source.id)?.contentSha256 ?? null,
      note: refused ? '網站拒絕自動連線；不重試、不繞過，請改為人工取得並更新 sources.json。' : `無法連線（${response.error ?? response.status}）。`,
    });
    continue;
  }
  const hash = sha256(response.body);
  const last = before.get(source.id)?.contentSha256;
  results.push({
    ...base,
    outcome: !last ? 'first_seen' : last === hash ? 'unchanged' : 'changed',
    httpStatus: response.status,
    contentSha256: hash,
    note: last && last !== hash ? '頁面內容與上次不同，請人工核對是否有新資料。' : null,
  });
}

const run = { schemaVersion: SCHEMA_VERSION, kind: 'update-run', ranAt: new Date().toISOString(), results };
writeJson(latestPath, run);
writeJson(join(DATA_DIR, 'updates', 'log', `${today()}.json`), run);
for (const item of results) console.log(`${item.outcome.padEnd(18)} ${item.sourceId}`);
