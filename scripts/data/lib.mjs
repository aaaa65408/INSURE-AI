// Shared helpers for the public-data scripts. Node 22+, no dependencies.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = join(ROOT, 'data');
/** Copy of the app-facing files that ships inside the app. Generated; never edit by hand. */
export const BUNDLED_DIR = join(ROOT, 'public', 'public-data');
export const SCHEMA_VERSION = 1;
export const USER_AGENT = 'INSURE-AI-data-bot/0.1 (+https://github.com/aaaa65408/INSURE-AI)';

/** Folders the app downloads. `sources` and `updates` stay in the repository only. */
export const APP_KINDS = ['companies', 'products', 'historical-products', 'clauses'];

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

export function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

export function listJsonFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listJsonFiles(full));
    else if (name.endsWith('.json')) out.push(full);
  }
  return out;
}

export const dataPath = (full) => relative(DATA_DIR, full).split(sep).join('/');
export const today = () => new Date().toISOString().slice(0, 10);

/** GET with a time limit. Never retries around a refusal: the caller records it. */
export async function politeFetch(url, { timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: controller.signal, redirect: 'follow' });
    const body = response.ok ? await response.text() : '';
    return { ok: response.ok, status: response.status, body };
  } catch (error) {
    return { ok: false, status: 0, body: '', error: error.name === 'AbortError' ? 'timeout' : String(error.cause?.code ?? error.message) };
  } finally {
    clearTimeout(timer);
  }
}

/** True when robots.txt forbids this path for every crawler. Missing robots.txt means no rule. */
export async function robotsDisallows(url) {
  const target = new URL(url);
  const robots = await politeFetch(`${target.origin}/robots.txt`, { timeoutMs: 10000 });
  if (!robots.ok) return false;
  let applies = false;
  for (const raw of robots.body.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const [key, ...rest] = line.split(':');
    const value = rest.join(':').trim();
    if (/^user-agent$/i.test(key)) applies = value === '*' || /insure-ai/i.test(value);
    else if (applies && /^disallow$/i.test(key) && value && target.pathname.startsWith(value)) return true;
  }
  return false;
}
