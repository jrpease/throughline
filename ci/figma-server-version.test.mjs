// The Figma server is pinned in .mcp.json, and prose that ships names the version
// ThroughLine was tested with. Nothing else ties the two together, so a pin bump
// would leave agents comparing users' servers with the old one. ci/README.md lists
// the rest of a bump, including the live run no test here can stand in for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const server = JSON.parse(read('.mcp.json')).mcpServers['figma-console'];
// The bridge plugin each server ships. The preflight compares users' servers against
// this number, so a bump must look it up: PLUGIN_VERSION in the package's
// figma-desktop-bridge/code.js.
const BRIDGE = { '2.5.1': '2.1.2' };
const pin = server.args.map((a) => a.match(/^figma-console-mcp@(.+)$/)?.[1]).find(Boolean);

test('the versions preflight and the README name the pinned Figma server', () => {
  assert.ok(pin, '.mcp.json pins figma-console-mcp');
  const tested = read('references/figma-scripting.md').match(/server `figma-console-mcp` (\d+\.\d+\.\d+)/)?.[1];
  assert.equal(tested, pin, 'references/figma-scripting.md: update the tested server, and the bridge version it ships');
  const scripting = read('references/figma-scripting.md');
  assert.ok(BRIDGE[pin], `add the bridge version figma-console-mcp ${pin} ships to BRIDGE`);
  assert.ok(scripting.includes(`**bridge\nplugin ${BRIDGE[pin]}**`), 'references/figma-scripting.md names another bridge version');
  assert.ok(scripting.includes(`\`bundledPluginVersion\` isn't ${BRIDGE[pin]} |`), 'the preflight table compares with another bridge version');
  // The steps an old install is given must name the server we pin.
  assert.deepEqual([...scripting.matchAll(/figma-console-mcp@([\w.]+)/g)].map((m) => m[1]), [pin]);
  assert.ok(read('README.md').includes(`pinned to version ${pin},`), 'README.md names another server version');
});

// 2.x starts with most tools off. The architect's fixed tool list has one of them
// (figma_get_styles), and a subagent can't switch a group on.
test('the tool group the architect needs is on', () => {
  assert.ok(read('agents/architect.md').includes('figma_get_styles'));
  assert.ok((server.env.FIGMA_TOOLSETS ?? '').split(',').includes('inspect'));
});
