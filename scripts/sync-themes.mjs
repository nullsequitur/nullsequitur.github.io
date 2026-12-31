#!/usr/bin/env node
/**
 * Sync compiled Albedo theme assets into nullsequitur.github.io.
 *
 * Resolution priority:
 *  1. Local sibling repo (`../albedo/dist/` or $ALBEDO_LOCAL_PATH) unless `--remote` is passed.
 *  2. Latest published GitHub Release (`https://github.com/nullsequitur/albedo/releases/latest/download/`).
 *  3. Existing checked-in fallback (`css/albedo.css`) if offline.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CSS_DEST = path.join(ROOT, 'css', 'albedo.css');
const REMOTE_BASE =
  process.env.ALBEDO_RELEASE_BASE ||
  'https://github.com/nullsequitur/albedo/releases/latest/download';

const forceRemote = process.argv.includes('--remote');
const localDir = process.env.ALBEDO_LOCAL_PATH
  ? path.resolve(process.env.ALBEDO_LOCAL_PATH)
  : path.resolve(ROOT, '..', 'albedo', 'dist');

async function syncFromLocal() {
  const srcCss = path.join(localDir, 'albedo.css');
  if (!fs.existsSync(srcCss)) return false;
  fs.mkdirSync(path.dirname(CSS_DEST), { recursive: true });
  fs.copyFileSync(srcCss, CSS_DEST);
  console.log(`[sync-themes] Synced css/albedo.css from local ${srcCss}`);
  return true;
}

async function syncFromRemote() {
  const url = `${REMOTE_BASE}/albedo.css`;
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const css = await res.text();
  fs.mkdirSync(path.dirname(CSS_DEST), { recursive: true });
  fs.writeFileSync(CSS_DEST, css, 'utf8');
  console.log(`[sync-themes] Synced css/albedo.css from ${url}`);
  return true;
}

async function main() {
  if (!forceRemote && (await syncFromLocal())) {
    return;
  }
  try {
    await syncFromRemote();
  } catch (err) {
    if (fs.existsSync(CSS_DEST)) {
      console.warn(`[sync-themes] Remote fetch failed (${err.message}); keeping cached css/albedo.css.`);
      return;
    }
    throw err;
  }
}

main().catch((err) => {
  console.error('[sync-themes] Fatal:', err);
  process.exit(1);
});
