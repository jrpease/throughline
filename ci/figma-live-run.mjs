// Tests the pinned Figma server against real Figma files: run it after changing the
// figma-console-mcp version in .mcp.json. `node --test` never reaches Figma, so it
// passes even when a new server breaks everything.
//
//   node ci/figma-live-run.mjs reads       the server, our tools and the bridge; changes nothing
//   node ci/figma-live-run.mjs component   a small component set with bound colours
//   node ci/figma-live-run.mjs card        a doc card and a fresh doc kit, around a stand-in component
//   node ci/figma-live-run.mjs drift       a composed screen in a product file, its gate, and drift
//   node ci/figma-live-run.mjs all         the four
//   node ci/figma-live-run.mjs clean       deletes what a timed-out run left behind
//       [--files <json>]                   other files to run in (default ci/figma-live-run.json)
//
// It starts the server exactly as .mcp.json does, next to any already running, and runs
// the snippets and scripts this repo ships. Everything but `reads` writes to Figma. Each
// deletes what it made and compares the file with how it started. After a timeout it
// doesn't delete, since the script may still be running in Figma: make the window visible,
// give it a few seconds to finish, then run `clean`.
//
// Needs Figma Desktop open with the Desktop Bridge running in the files, and the window
// visible throughout: Figma pauses a hidden one partway through a write. `drift` needs the
// product file's tab in front and `card` the system file's. Each waits for it.
// Don't publish the library while it runs. Not run in CI: see ci/README.md.
//
// Exit: 0 every check passed, 1 a check failed, 2 usage, or a timeout that left things behind.
import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildPayload } from '../scripts/doc-card-payload.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const text = (path) => readFileSync(join(ROOT, path), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = JSON.stringify;
const SCREEN = 'ThroughLine live run';
const STAND_IN = 'ThroughLineLiveRun';

let failed = 0;
function check(name, ok, detail) {
  if (!ok) failed += 1;
  console.log(`${ok ? '✓' : '✗'} ${name}${!ok && detail !== undefined ? `\n    ${typeof detail === 'string' ? detail : q(detail)}`.slice(0, 900) : ''}`);
  return ok;
}

class Timeout extends Error {}

// ── The server, over stdio ───────────────────────────────────────────────────
async function startServer() {
  const config = JSON.parse(text('.mcp.json')).mcpServers['figma-console'];
  const env = { ...process.env, ...config.env, FIGMA_ACCESS_TOKEN: process.env.FIGMA_ACCESS_TOKEN ?? '' };
  const child = spawn(config.command, config.args, { stdio: ['pipe', 'pipe', 'ignore'], env });
  const pending = new Map();
  let id = 0;
  createInterface({ input: child.stdout }).on('line', (line) => {
    let m;
    try { m = JSON.parse(line); } catch { return; }
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  });
  const send = (m) => child.stdin.write(`${q({ jsonrpc: '2.0', ...m })}\n`);
  const request = (method, params, ms = 200000) => new Promise((res, rej) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); rej(new Timeout(`no answer to ${method} in ${ms / 1000}s`)); }, ms);
    pending.set(n, (m) => { clearTimeout(timer); res(m); });
    send({ id: n, method, params });
  });
  const init = await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'throughline-live-run', version: '1' } });
  send({ method: 'notifications/initialized' });

  // One tool call: { ok, data, raw }. data is the parsed JSON a tool returns as text.
  const call = async (name, args = {}) => {
    const m = await request('tools/call', { name, arguments: args });
    if (m.error) return { ok: false, data: null, raw: m.error.message };
    const raw = m.result.content.find((c) => c.type === 'text')?.text ?? '';
    let data = null;
    try { data = JSON.parse(raw); } catch { /* not JSON */ }
    return { ok: !m.result.isError, data, raw, content: m.result.content };
  };
  // figma_execute in one named file. Throws on failure; a Timeout means it may still be
  // running, which a bridge that dropped mid-call can't rule out either.
  const execute = async (fileKey, code, timeout = 30000) => {
    const r = await call('figma_execute', { fileKey, code, timeout });
    if (r.ok && r.data?.success) return r.data.result;
    throw new (/timed out|still busy|reconnect|disconnect|connection|switched files/i.test(r.raw) ? Timeout : Error)(r.data?.error ?? r.raw);
  };
  return {
    version: init.result.serverInfo.version,
    listTools: async () => new Set((await request('tools/list', {})).result.tools.map((t) => t.name)),
    call, execute,
    stop: () => { child.stdin.end(); child.kill(); },
  };
}

async function openFiles(server) {
  return (await server.call('figma_list_open_files')).data?.files ?? [];
}

// Whether a file's tab is the visible one. The server's isActive isn't that: after a
// restart it's whichever file connected last. Figma slows timers in a hidden tab, to between half a second and one.
async function inFront(server, file) {
  try {
    return await server.execute(file.fileKey, 'const t = Date.now(); await new Promise((r) => setTimeout(r, 50)); return Date.now() - t;') < 250;
  } catch {
    return false;  // the bridge reconnected mid-call: the next round asks again
  }
}

async function waitFor(server, files, { front = null, seconds = 600 } = {}) {
  let told = false;
  for (let i = 0; i < seconds / 2; i++) {
    const open = await openFiles(server);
    const missing = files.filter((f) => !open.some((o) => o.fileKey === f.fileKey));
    const behind = !missing.length && front && !(await inFront(server, front));
    if (!missing.length && !behind) return;
    if (!told && i >= 5) {
      console.log(missing.length ? `… run the Desktop Bridge in: ${missing.map((f) => f.name).join(', ')}` : `… bring ${front.name} to the front`);
      told = true;
    }
    await sleep(2000);
  }
  throw new Error('the files are not ready: see the line above');
}

// ── What the repo ships ──────────────────────────────────────────────────────
function snippet(file, heading = '## The snippet') {
  const md = text(`references/${file}`);
  const at = md.indexOf(`\n${heading}\n`);
  if (at === -1) throw new Error(`${file} has no "${heading}"`);
  const start = md.indexOf('```js\n', at) + '```js\n'.length;
  return md.slice(start, md.indexOf('\n```', start));
}

function script(name, ...args) {
  return execFileSync(process.execPath, [join(ROOT, 'scripts', name), ...args], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] });
}

const compose = (server, fileKey, mode, spec) => server.execute(fileKey,
  `const MODE = ${q(mode)};\nconst SPEC = ${q(spec)};\n${snippet('figma-compose.md')}\nreturn await runCompose(MODE, SPEC);`);

// Enough of a file's state to tell whether a run put it back.
const snapshot = (server, fileKey, page) => server.execute(fileKey, `
  const page = figma.root.children.find((p) => p.name === ${q(page)});
  if (!page) throw new Error('no page named ' + ${q(page)});
  await page.loadAsync();
  return {
    pages: figma.root.children.map((p) => [p.id, p.name]),
    frames: page.children.map((n) => [n.id, n.name, n.x, n.y, n.width, n.height]),
    collections: (await figma.variables.getLocalVariableCollectionsAsync()).length,
    variables: (await figma.variables.getLocalVariablesAsync()).length,
    kitFile: figma.root.getSharedPluginData('throughline', 'docKitFile'),
    liveRunKit: figma.root.getSharedPluginData('throughline', 'liveRunKit'),
  };`);

// Runs a writing test, then its cleanup, then compares the file with its start.
async function reversible(server, file, body, cleanup) {
  const before = await snapshot(server, file.fileKey, file.page);
  const made = {};
  try {
    await body(made);
  } catch (e) {
    if (e instanceof Timeout) {
      console.log(`✗ timed out: ${e.message}`);
      console.log(`  Nothing was deleted, since the script may still be running in ${file.name}.`);
      console.log('  Make the Figma window visible, wait a few seconds, then run: node ci/figma-live-run.mjs clean');
      throw e;
    }
    check('ran to the end', false, e.message);
  }
  await cleanup(made);
  const after = await snapshot(server, file.fileKey, file.page);
  check(`${file.name} is back to how it started`, q(after) === q(before), { before, after });
}

// The kit this run draws is marked on the file's root before it exists, and deleted only
// on that mark: a real kit looks the same. The mark is the time, and stops counting after a
// day or once it has handed the page to a person, so it can't outlive this kit and delete a
// real one drawn later. Safe to call when there is nothing to delete.
const markKit = (server, fileKey) => server.execute(fileKey, `figma.root.setSharedPluginData('throughline', 'liveRunKit', ${q(new Date().toISOString())}); return true;`);
const removeKit = (server, fileKey) => server.execute(fileKey, `
  const mark = figma.root.getSharedPluginData('throughline', 'liveRunKit');
  if (!mark) return false;
  const kit = figma.root.children.find((p) => p.name === 'Documentation Kit');
  if (kit) {
    await kit.loadAsync();
    const other = kit.children.filter((n) => !/^(_Doc\\/|Status=)/.test(n.name));
    const recent = Date.now() - Date.parse(mark) < 24 * 60 * 60 * 1000;
    if (other.length || !recent) {
      figma.root.setSharedPluginData('throughline', 'liveRunKit', '');
      throw new Error((other.length ? 'the Documentation Kit page holds something this run did not draw (' + other[0].name + ')' : 'the Documentation Kit page may be a real one: the live run that marked it was over a day ago')
        + '. Nothing was deleted. If the kit is left over from a live run, delete the page by hand and clear docKitFile on the file (shared plugin data, throughline)');
    }
    if (figma.currentPage.id === kit.id) await figma.setCurrentPageAsync(figma.root.children.find((p) => p.id !== kit.id));
    kit.remove();
  }
  figma.root.setSharedPluginData('throughline', 'docKitFile', '');
  figma.root.setSharedPluginData('throughline', 'liveRunKit', '');
  return Boolean(kit);`, 60000);

const removeFrame = (server, fileKey, id) => id && server.execute(fileKey, `
  const n = await figma.getNodeByIdAsync(${q(id)});
  if (n) n.remove();
  return true;`);

// ── The tests ────────────────────────────────────────────────────────────────
async function reads(server, files) {
  const listed = await server.listTools();
  const agentTools = new Set(['architect', 'figma-executor', 'reviewer'].flatMap((a) =>
    [...text(`agents/${a}.md`).match(/^tools:.*$/m)[0].matchAll(/mcp__figma-console__(figma_\w+)/g)].map((m) => m[1])));
  const missing = [...agentTools].filter((t) => !listed.has(t));
  check(`server ${server.version} lists all ${agentTools.size} tools the agents use (${listed.size} listed)`, agentTools.size > 0 && !missing.length, missing);

  // The versions preflight: a tool in a group that's off says so, and can be switched on.
  const off = await server.call('figma_get_file_versions');
  check('a switched-off tool says it is disabled', !off.ok && /disabled/.test(off.raw), off.raw);
  await server.call('figma_enable_toolsets', { toolsets: ['docs'] });
  check('figma_enable_toolsets switches its group on', (await server.listTools()).has('figma_get_file_versions'));

  await waitFor(server, [files.component]);
  const status = (await server.call('figma_get_status', { probe: true })).data;
  const ws = status.transport.websocket;
  const tested = text('references/figma-scripting.md').match(/`bundledPluginVersion` isn't ([\d.]+) \|/)[1];
  check(`the server ships the bridge the preflight names (${tested})`, ws.bundledPluginVersion === tested, ws.bundledPluginVersion);
  check('status has the fields the preflight reads', Boolean(status.pluginPath && ws.connectedFile?.pluginVersion && Array.isArray(ws.connectedFiles)), ws);
  for (const f of ws.connectedFiles ?? []) console.log(`  bridge ${f.pluginVersion} in ${f.fileName}${f.pluginUpdateAvailable ? ' (out of date)' : ''}`);

  for (const [tool, args] of [['figma_get_variables', { format: 'summary' }], ['figma_get_text_styles', {}], ['figma_get_library_variables', {}],
    ['figma_search_components', { query: 'button', includePrivate: true }], ['figma_get_selection', {}], ['figma_capture_screenshot', {}]]) {
    const r = await server.call(tool, args);
    check(tool, r.ok, r.raw);
  }
  const styles = await server.call('figma_get_styles');
  const refusedToken = styles.raw.match(/Figma API error \((401|403)\)/)?.[1];
  if (refusedToken) console.log(`- figma_get_styles not checked: Figma refused FIGMA_ACCESS_TOKEN (${refusedToken}), so it has expired or lacks a scope`);
  else if (process.env.FIGMA_ACCESS_TOKEN) check('figma_get_styles', styles.ok, styles.raw);
  else check('figma_get_styles is on, and asks for a token (none set)', /FIGMA_ACCESS_TOKEN/.test(styles.raw), styles.raw);
}

async function component(server, files) {
  const file = files.component;
  await waitFor(server, [file]);
  await reversible(server, file, async (made) => {
    const built = await server.execute(file.fileKey, `
      const page = figma.root.children.find((p) => p.name === ${q(file.page)});
      await page.loadAsync();
      const vars = (await figma.variables.getLocalVariablesAsync('COLOR')).slice(0, 2);
      await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
      const frame = figma.createFrame();
      try {
        frame.name = ${q(SCREEN)};
        const right = Math.max(0, ...page.children.map((n) => n.x + n.width));
        page.appendChild(frame);
        frame.x = right + 2000;
        frame.resize(400, 200);
        const variants = ['Default', 'Hover'].map((state, i) => {
          const c = figma.createComponent();
          c.name = 'State=' + state;
          c.layoutMode = 'HORIZONTAL';
          c.paddingLeft = c.paddingRight = 16;
          c.paddingTop = c.paddingBottom = 8;
          c.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }, 'color', vars[i])];
          const t = figma.createText();
          t.fontName = { family: 'Inter', style: 'Regular' };
          t.characters = state;
          c.appendChild(t);
          frame.appendChild(c);
          return c;
        });
        const set = figma.combineAsVariants(variants, frame);
        set.name = ${q(STAND_IN)};
        return { frame: frame.id, set: set.id, bound: vars.map((v) => v.id) };
      } catch (e) { frame.remove(); throw e; }`);
    made.frame = built.frame;
    const back = await server.execute(file.fileKey, `
      const n = await figma.getNodeByIdAsync(${q(built.set)});
      return { type: n.type, bound: n.children.map((c) => c.fills[0].boundVariables?.color?.id) };`);
    check('a component set, not frames', back.type === 'COMPONENT_SET', back);
    check('its colours stay bound to variables', q(back.bound) === q(built.bound), back);
    const waited = await server.execute(file.fileKey, 'const t = Date.now(); await new Promise((r) => setTimeout(r, 35000)); return Date.now() - t;', 60000);
    check('a script can run past 30 seconds', waited >= 35000, waited);
  }, (made) => removeFrame(server, file.fileKey, made.frame));
}

const CARD_RECORD = {
  name: STAND_IN,
  summary: 'A stand-in component for the live run.',
  description: 'The live run draws this card and deletes it.',
  whenToUse: ['Checking a new Figma server'],
  whenNotToUse: ['Anything else'],
  dos: ['Delete it afterwards.'],
  donts: ['Publish the library while it exists.'],
  accessibility: ['None: it is never used.'],
  status: 'draft',
  updatedAt: '2026-12-02',
};

async function card(server, files) {
  const file = files.system;
  await waitFor(server, [file], { front: file });
  const kitNodes = "figma.root.findAllWithCriteria({ sharedPluginData: { namespace: 'throughline', keys: ['docKit', 'docCard'] } })";
  const clear = await server.execute(file.fileKey, `
    await figma.loadAllPagesAsync();
    return !${kitNodes}.length && !figma.root.getSharedPluginData('throughline', 'docKitFile')
      && !figma.root.children.some((p) => p.name === 'Documentation Kit');`, 60000);
  if (!check(`${file.name} has no doc kit or cards of its own`, clear, 'this test draws a fresh kit and deletes it, so it only runs in a file without one')) return;

  const manifest = {
    figma: { fileKey: file.fileKey, docKit: null, docCardVariables: file.docCardVariables, docCardTextStyles: file.docCardTextStyles },
    components: { meta: { [STAND_IN]: { status: 'draft' } } },
  };
  const payload = (figma, nodeId = null) => buildPayload({
    record: CARD_RECORD, manifest: { ...manifest, figma: { ...manifest.figma, ...figma } }, builderMarkdown: text('references/doc-card-builder.md'), nodeId,
  }).code;
  const refusal = (code) => server.execute(file.fileKey, code, 60000).then(() => 'it drew instead of refusing', (e) => { if (e instanceof Timeout) throw e; return e.message; });

  await reversible(server, file, async (made) => {
    // The renderer moves the component it documents into the card, so never give it a real one.
    const stand = await server.execute(file.fileKey, `
      const page = figma.root.children.find((p) => p.name === ${q(file.page)});
      await page.loadAsync();
      const col = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === ${q(file.cardFill.collection)});
      const fill = (await figma.variables.getLocalVariablesAsync('COLOR')).find((v) => v.variableCollectionId === col.id && v.name === ${q(file.cardFill.name)});
      const card = figma.createFrame();
      try {
        card.name = ${q(SCREEN)};
        page.appendChild(card);
        card.layoutMode = 'VERTICAL';
        card.primaryAxisSizingMode = card.counterAxisSizingMode = 'AUTO';
        card.itemSpacing = card.paddingTop = card.paddingBottom = card.paddingLeft = card.paddingRight = 24;
        card.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', fill)];
        const variants = ['1', '2'].map((step) => { const c = figma.createComponent(); c.name = 'step=' + step; c.resize(160, 40); card.appendChild(c); return c; });
        const set = figma.combineAsVariants(variants, card);
        set.name = ${q(STAND_IN)};
        return { card: card.id, set: set.id };
      } catch (e) { card.remove(); throw e; }`);
    made.card = stand.card;

    const pad = file.docCardVariables.spacePadding;
    const bare = await refusal(payload({ docCardVariables: { ...file.docCardVariables, spacePadding: pad.name } }, stand.card));
    check('a variable name in two collections is refused', /resolves to 2 variables/.test(bare), bare);

    await markKit(server, file.fileKey);
    const first = await server.execute(file.fileKey, payload({}, stand.card), 120000);
    check('the card draws, with a fresh kit', first.kitDrawn === true && first.bandsRendered.length > 0, first);
    const drawn = await server.execute(file.fileKey, `
      await figma.loadAllPagesAsync();
      const named = async (alias) => alias ? (await figma.variables.getVariableByIdAsync(alias.id)).name : null;
      const header = ${kitNodes}.find((n) => n.type === 'COMPONENT_SET');
      const card = await figma.getNodeByIdAsync(${q(stand.card)});
      return { radii: await Promise.all(header.children.map((v) => named(v.boundVariables.topLeftRadius))), holdsSet: Boolean(card.findOne((n) => n.id === ${q(stand.set)})) };`, 60000);
    check('every kit header has the recorded radius', drawn.radii.length === 4 && drawn.radii.every((r) => r === file.docCardVariables.radiusBand.name), drawn.radii);
    check('the component is in the card', drawn.holdsSet);

    const docKit = { fileKey: file.fileKey };
    const again = await server.execute(file.fileKey, payload({ docKit }), 120000);
    check('drawing it again reuses the kit and gives the same card', !again.kitDrawn && again.render === first.render && again.recordHash === first.recordHash, again);

    await server.execute(file.fileKey, `
      await figma.loadAllPagesAsync();
      const header = ${kitNodes}.find((n) => n.type === 'COMPONENT_SET');
      header.children.find((v) => v.name === 'Status=deprecated').fills = (await figma.getNodeByIdAsync(${q(stand.card)})).fills;
      return true;`, 60000);
    const same = await refusal(payload({ docKit }));
    check('a header that matches the card is refused, by name', /Status=deprecated/.test(same), same);
  }, async (made) => {
    await removeFrame(server, file.fileKey, made.card);
    await removeKit(server, file.fileKey);
  });
}

async function drift(server, files) {
  const { system, product } = files;
  await waitFor(server, [system, product], { front: product });
  const dir = mkdtempSync(join(tmpdir(), 'throughline-live-run-'));
  const save = (name, value) => { const p = join(dir, name); writeFileSync(p, q(value)); return p; };
  const workspace = (...args) => script('design-workspace.mjs', ...args, '--dir', dir);
  try {
    // A system repo with nothing in it but the file's identity, recorded the way compose-figma does.
    save('design-system.json', { schemaVersion: 8, figma: { fileKey: system.fileKey }, components: { built: [], meta: {} } });
    const own = await compose(server, system.fileKey, 'signals', { pages: [system.page], manifestFileKey: system.fileKey, openFileKey: system.fileKey, systemCollectionKeys: null, forced: null });
    workspace('system', 'keys', '--from', save('own.json', own));
    const keys = JSON.parse(readFileSync(join(dir, 'design-system.json'), 'utf8')).figma.collectionKeys;

    const signals = await compose(server, product.fileKey, 'signals', { pages: product.libraryPages, manifestFileKey: system.fileKey, openFileKey: product.fileKey, systemCollectionKeys: keys, forced: null });
    check('the product file is read as using the system', signals.mode === 'a' && signals.consumer === true, signals.reason);
    const list = save('list.json', await compose(server, product.fileKey, 'library-list', {}));
    workspace('cache', 'init', '--from', list);
    const want = JSON.parse(workspace('cache', 'missing', '--from', list));
    for (let i = 0; i < want.length; i += 20) {
      workspace('cache', 'merge', '--from', save('import.json', await compose(server, product.fileKey, 'library-import', { keys: want.slice(i, i + 20) })));
    }
    const left = JSON.parse(workspace('cache', 'missing', '--from', list));
    check(`all ${want.length} library variables are read`, want.length > 0 && !left.length, left);
    const library = { pages: product.libraryPages, cache: JSON.parse(workspace('cache', 'get')), systemCollectionKeys: keys };

    await reversible(server, product, async (made) => {
      const description = { screen: SCREEN, page: product.page, ...product.description };
      const missing = structuredClone(description);
      missing.root.children.push({ component: 'live run missing component' });
      const refused = await compose(server, product.fileKey, 'build', { description: missing, fileKey: product.fileKey, library });
      check('a component the library lacks is refused', !refused.ok && refused.errors.some((e) => e.kind === 'missing-component'), refused);

      const built = await compose(server, product.fileKey, 'build', { description, fileKey: product.fileKey, library });
      if (!check('the screen builds', built.ok, built)) return;
      made.screen = built.wipId;
      const target = { page: product.page, screens: [built.wipName], fileKey: product.fileKey, libraryTokens: JSON.parse(workspace('tokens')) };
      const gate = await server.execute(product.fileKey, `const TARGET = ${q(target)};\nconst SKIP = [];\n${snippet('figma-adherence.md')}\nreturn await runScreenGate(TARGET, SKIP);`);
      check('it passes the screen gate', gate.pass, gate.failures);
      made.screen = (await compose(server, product.fileKey, 'finalize', { page: product.page, screen: SCREEN, fileKey: product.fileKey })).id;

      script('screens.mjs', 'record', '--system', dir, '--side', 'figma', '--screen', SCREEN, '--target', product.page,
        '--plan', save('plan.json', description), '--file-key', product.fileKey, '--library-pages', product.libraryPages.join(','));
      const offline = script('drift-check.mjs', 'check', '--system', dir, '--allow-empty');
      const used = product.description.root.children.find((n) => n.component).component;
      check('drift names the components it cannot check', offline.includes(`untracked (no doc record): ${used}`), offline);

      const entries = Object.values(JSON.parse(readFileSync(join(dir, 'design-system/screens.json'), 'utf8')).screens);
      const state = async (list_) => (await server.execute(product.fileKey,
        `const SPEC = ${q({ entries: list_, library: { cache: library.cache, systemCollectionKeys: keys } })};\n${snippet('figma-drift.md', '## The screens snippet')}\nreturn await runDriftScreens(SPEC);`)).screens[0];
      const clean = await state(entries);
      check('drift: clean', clean.state === 'clean', clean);
      const edited = structuredClone(entries);
      edited[0].plan.root.children.at(-1).component = 'live run missing component';
      const broken = await state(edited);
      check('drift: broken, when the record names a missing component', broken.state === 'broken', broken);
      await server.execute(product.fileKey, `(await figma.getNodeByIdAsync(${q(made.screen)})).name = ${q(`${SCREEN} renamed`)}; return true;`);
      const gone = await state(entries);
      check('drift: gone, when the frame is renamed', gone.state === 'gone', gone);
    }, (made) => removeFrame(server, product.fileKey, made.screen));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function clean(server, files) {
  const all = Object.values(files);
  await waitFor(server, all);
  for (const file of all) {
    const removed = await server.execute(file.fileKey, `
      const page = figma.root.children.find((p) => p.name === ${q(file.page)});
      await page.loadAsync();
      const names = ${q([SCREEN, `WIP: ${SCREEN}`, `${SCREEN} renamed`])};
      const ours = page.children.filter((n) => names.includes(n.name));
      const removed = ours.map((n) => n.name);
      for (const n of ours) n.remove();
      return removed;`);
    if (await removeKit(server, file.fileKey)) removed.push('Documentation Kit');
    console.log(`  ${file.name}: ${removed.length ? `deleted ${removed.join(', ')}` : 'nothing left behind'}`);
  }
}

// ── CLI ──────────────────────────────────────────────────────────────────────
const TESTS = { drift, reads, component, card };
const COMMANDS = { ...TESTS, clean };
let opts;
try {
  opts = parseArgs({ allowPositionals: true, options: { files: { type: 'string', default: join(ROOT, 'ci/figma-live-run.json') } } });
} catch (e) {
  console.error(e.message);
  process.exit(2);
}
const [name] = opts.positionals;
if (opts.positionals.length !== 1 || (name !== 'all' && !Object.hasOwn(COMMANDS, name))) {
  console.error('usage: node ci/figma-live-run.mjs reads|component|card|drift|all|clean [--files <json>]');
  process.exit(2);
}
const files = JSON.parse(readFileSync(opts.values.files, 'utf8'));
const server = await startServer();
console.log(`figma-console-mcp ${server.version}`);
let code = 0;
try {
  for (const t of name === 'all' ? Object.keys(TESTS) : [name]) {
    console.log(`\n${t}`);
    await COMMANDS[t](server, files);
  }
} catch (e) {
  console.log(`✗ stopped: ${e.message}`);
  code = e instanceof Timeout ? 2 : 1;
} finally {
  server.stop();
}
console.log(code || failed ? `\n${failed} failed${code ? ', and the run stopped early' : ''}` : name === 'clean' ? '' : '\nall passed');
process.exit(code || (failed ? 1 : 0));
