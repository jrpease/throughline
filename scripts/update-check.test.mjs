import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isNewer, installed, checkForUpdate } from './update-check.mjs';
import { install } from './install.mjs';

const root = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'tl-update-'));
  for (const [name, value] of Object.entries(files)) writeFileSync(join(dir, name), JSON.stringify(value));
  return dir;
};
const plugin = (version) => root({ 'package.json': { name: '@radicool/throughline', version } });
const registry = (version) => async () => ({ ok: true, json: async () => ({ version }) });

test('isNewer compares numbers, not text, and stays quiet on anything else', () => {
  assert.equal(isNewer('0.36.0', '0.35.0'), true);
  assert.equal(isNewer('0.100.0', '0.99.9'), true);
  assert.equal(isNewer('1.0.0', '0.99.9'), true);
  assert.equal(isNewer('0.35.0', '0.35.0'), false);
  assert.equal(isNewer('0.35.9', '0.36.0'), false);
  assert.equal(isNewer('0.36.0', '0.36.0-beta.1'), false);
  assert.equal(isNewer(undefined, '0.35.0'), false);
});

test('a plugin install is told the plugin command', async () => {
  const line = await checkForUpdate({ root: plugin('0.35.0'), env: {}, fetcher: registry('0.36.0') });
  assert.match(line, /^ThroughLine 0\.36\.0 is out \(this is 0\.35\.0\)\./);
  // Refreshing the marketplace alone leaves the installed plugin where it was.
  assert.match(line, /claude plugin update throughline@throughline-marketplace/);
});

test('every installed target is stamped, and told its own installer command', async () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const target of ['cursor', 'codex', 'generic']) {
    const dir = mkdtempSync(join(tmpdir(), 'tl-install-'));
    install({ target, dir });
    assert.deepEqual(installed(join(dir, '.throughline')), { version, target });
    const line = await checkForUpdate({ root: join(dir, '.throughline'), env: {}, fetcher: registry('999.0.0') });
    assert.ok(line.includes(`@radicool/throughline@999.0.0 init --target=${target}`), line);
  }
});

test('it says nothing when current, offline, refused, or given nonsense', async () => {
  const at = { root: plugin('0.36.0'), env: {} };
  assert.equal(await checkForUpdate({ ...at, fetcher: registry('0.36.0') }), null);
  assert.equal(await checkForUpdate({ ...at, fetcher: async () => { throw new TypeError('fetch failed'); } }), null);
  assert.equal(await checkForUpdate({ ...at, fetcher: async () => ({ ok: false }) }), null);
  assert.equal(await checkForUpdate({ ...at, fetcher: registry({ not: 'a version' }) }), null);
});

test('no request when it is switched off, or when the install can\'t be identified', async () => {
  let asked = 0;
  const fetcher = async () => { asked += 1; return { ok: true, json: async () => ({ version: '9.0.0' }) }; };
  assert.equal(await checkForUpdate({ root: plugin('0.35.0'), env: { THROUGHLINE_NO_UPDATE_CHECK: '1' }, fetcher }), null);
  assert.equal(await checkForUpdate({ root: root({ 'package.json': { name: 'their-app', version: '0.1.0' } }), env: {}, fetcher }), null);
  assert.equal(asked, 0);
});

test('the request carries only the package name', async () => {
  let call;
  await checkForUpdate({ root: plugin('0.35.0'), env: {}, fetcher: async (...args) => { call = args; return { ok: false }; } });
  assert.equal(call[0], 'https://registry.npmjs.org/@radicool/throughline/latest');
  assert.deepEqual(Object.keys(call[1]), ['signal']);
});

test('run as a command it prints the line, through a symlinked folder too', () => {
  const real = plugin('0.35.0');
  mkdirSync(join(real, 'scripts'));
  copyFileSync(fileURLToPath(new URL('./update-check.mjs', import.meta.url)), join(real, 'scripts/update-check.mjs'));
  const link = join(mkdtempSync(join(tmpdir(), 'tl-link-')), 'plugin');
  symlinkSync(real, link);
  const stub = "data:text/javascript,globalThis.fetch = async () => ({ ok: true, json: async () => ({ version: '0.36.0' }) });";
  const { THROUGHLINE_NO_UPDATE_CHECK: _, ...env } = process.env;
  for (const dir of [real, link]) {
    const run = spawnSync(process.execPath, ['--import', stub, join(dir, 'scripts/update-check.mjs')], { encoding: 'utf8', env });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /^ThroughLine 0\.36\.0 is out \(this is 0\.35\.0\)\..*\n$/);
  }
});
