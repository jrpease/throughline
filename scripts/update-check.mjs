// Says in one line when a newer ThroughLine is out, and how to get it. Run by
// /throughline:start and /throughline:design-system-status, from the plugin (or
// .throughline/scripts).
//
//   node scripts/update-check.mjs
//
// Asks the public npm registry for the latest version number and sends nothing about
// the user or the project. Prints nothing when ThroughLine is current, when the registry
// can't be reached within three seconds, or when THROUGHLINE_NO_UPDATE_CHECK is set (no
// request is made then). Always exits 0: this never stops the command that runs it.
//
// The installed version is <root>/version.json, which install.mjs writes into
// .throughline/, or else the plugin's own package.json.
import { readFileSync, realpathSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PACKAGE = '@radicool/throughline';
const LATEST = `https://registry.npmjs.org/${PACKAGE}/latest`;

const parse = (v) => /^(\d+)\.(\d+)\.(\d+)$/.exec(String(v))?.slice(1).map(Number) ?? null;

// False when either isn't a plain x.y.z: a pre-release install is someone testing one.
export function isNewer(latest, installed) {
  const a = parse(latest);
  const b = parse(installed);
  if (!a || !b) return false;
  const i = a.findIndex((n, at) => n !== b[at]);
  return i !== -1 && a[i] > b[i];
}

// → { version, target }: target is null for the Claude Code plugin.
export function installed(root) {
  const read = (file) => {
    try { return JSON.parse(readFileSync(join(root, file), 'utf8')); } catch { return null; }
  };
  const stamp = read('version.json');
  if (stamp?.version) return { version: stamp.version, target: stamp.target ?? null };
  const pkg = read('package.json');
  return pkg?.name === PACKAGE ? { version: pkg.version, target: null } : null;
}

export function notice({ version, target }, latest) {
  const how = target
    ? `run "npx ${PACKAGE}@${latest} init --target=${target}" in this folder and restart your agent`
    : 'run "claude plugin marketplace update throughline-marketplace && claude plugin update throughline@throughline-marketplace" in a terminal and restart Claude Code';
  return `ThroughLine ${latest} is out (this is ${version}). To update, ${how}.`;
}

export async function checkForUpdate({ root, env = process.env, fetcher = fetch }) {
  if (env.THROUGHLINE_NO_UPDATE_CHECK) return null;
  const current = installed(root);
  if (!current) return null;
  try {
    const res = await fetcher(LATEST, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const { version } = await res.json();
    return isNewer(version, current.version) ? notice(current, version) : null;
  } catch {
    return null;
  }
}

// Node resolves symlinks in import.meta.url but not in argv, so a symlinked ~/.claude
// would otherwise never match, and print nothing.
function isDirectInvocation() {
  try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; }
}

if (isDirectInvocation()) {
  const line = await checkForUpdate({ root: join(dirname(fileURLToPath(import.meta.url)), '..') });
  if (line) console.log(line);
}
