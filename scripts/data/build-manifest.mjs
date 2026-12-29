// Writes data/manifest.json: the list of files the app downloads, with a hash each,
// so the app only fetches files that changed since its last visit.
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { APP_KINDS, BUNDLED_DIR, DATA_DIR, SCHEMA_VERSION, dataPath, listJsonFiles, readJson, sha256, writeJson } from './lib.mjs';

const files = APP_KINDS.flatMap((kind) =>
  listJsonFiles(join(DATA_DIR, kind)).map((full) => {
    const text = readFileSync(full, 'utf8');
    const parsed = JSON.parse(text);
    return { path: dataPath(full), kind: parsed.kind, recordKind: parsed.recordKind, sha256: sha256(text), bytes: Buffer.byteLength(text), records: parsed.records.length };
  }),
);
const contentHash = sha256(files.map((file) => `${file.path}:${file.sha256}`).join('\n'));
const manifestPath = join(DATA_DIR, 'manifest.json');
let previous = null;
try { previous = readJson(manifestPath); } catch { /* first run */ }
if (previous?.contentHash === contentHash) {
  console.log(`manifest: unchanged (${previous.dataVersion})`);
} else {
  const now = new Date().toISOString();
  writeJson(manifestPath, { schemaVersion: SCHEMA_VERSION, dataVersion: now, contentHash, files });
  console.log(`manifest: ${files.length} files, version ${now}`);
}

// The copy shipped inside the app (first launch and offline use). Always rebuilt from data/.
rmSync(BUNDLED_DIR, { recursive: true, force: true });
for (const kind of APP_KINDS) cpSync(join(DATA_DIR, kind), join(BUNDLED_DIR, kind), { recursive: true });
cpSync(manifestPath, join(BUNDLED_DIR, 'manifest.json'));
console.log('bundled copy: public/public-data');
