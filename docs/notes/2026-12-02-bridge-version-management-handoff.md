# Handoff: managing the Figma server and bridge plugin versions

Date: 2026-12-02

## What shipped

0.35.0 is on npm. It moves the pin from `figma-console-mcp` 1.40.8 to 1.46.0 (#214)
and carries #213, #215 and #217. The live runs 0.34.0 owed are done: drift in a product
file (#209), the doc card with a named collection (#191) and the rounded header (#198).
That finishes `2026-11-17-live-figma-runs-handoff.md`.

## The thread: we manage half of this

ThroughLine pins the **server**. Nothing manages the **bridge plugin** the user runs in
Figma, which has its own version number.

| | Server | Bridge plugin |
|---|---|---|
| Who sets it | ThroughLine's exact pin (by hand on Codex and generic) | Whichever server started last on that computer |
| How it updates | A ThroughLine release | The user re-imports it in Figma |
| In 0.35.0 | 1.46.0 | 1.41.5 |
| Latest, 2026-12-02 | 2.5.1 | 2.1.2 |

Facts, read from the published packages and this repo:

- The server reports an out-of-date bridge as `pluginUpdateAvailable` in
  `figma_get_status`. No skill, agent or reference here reads it.
- `skills/figma-environment-setup/SKILL.md` step 4c doesn't say where the bridge's
  manifest is (`~/.figma-console-mcp/plugin/manifest.json`), and tells the user to
  confirm a pairing code. In 1.46.0 the code field is for cloud pairing, and local
  connections on 2026-12-02 needed none.
- Every server copies its own bridge into `~/.figma-console-mcp/plugin/` on startup
  without checking for a newer one. 2.5.1 still does.
- 37 server releases between 2026-09-01 and 2026-12-02, and nothing tells us when the
  pin falls behind.

## Proposed, not agreed

The owner has seen these and hasn't decided on any of them.

1. Keep the exact pin.
2. Check the bridge whenever an agent connects. If it's out of date, tell the user once
   with the path and steps.
3. Fix setup step 4c.
4. Review the pin at every minor release, sooner for a security fix or a bug we've hit,
   with the live checks below turned into a script in the repo.
5. Ask upstream not to replace a newer bridge with an older one.

Suggested order: 2 to 4 in the next release, then 2.x (#216), so the check is in place
when 2.x makes everyone re-import again.

## Open questions

- **Should an out-of-date bridge warn or block?** Claude recommended warning, because
  most server updates don't need a new bridge. This is the one to settle first.
- Does anything we ship need a minimum bridge version? Not looked into.
- Does `pluginUpdateAvailable` show up when the bridge is newer than the server? Not
  tested.

## Small follow-ups from the 0.35.0 review, not filed

- In a product file, a component from another library shows as "untracked (no doc
  record)" on every drift run and can't be cleared (`scripts/screens.mjs`).
- An untracked component clears only when the screen is composed again.
  `commands/drift.md` doesn't say so.
- `references/figma-scripting.md`, the wrapped-grid section, says a timeout rolls the
  call back. The section above it says the script keeps running, which is right.
- `docs/specs/2026-10-14-drift.md` doesn't record what #217 changed.

## The live-test client

It runs a chosen server version next to the session's own. The open bridge connects to
both. Call `figma_execute` with a `fileKey`, and keep Figma visible.

```js
// Minimal stdio MCP client for figma-console-mcp@1.46.0
import {spawn} from 'node:child_process';
import readline from 'node:readline';
export async function start(){
  const p=spawn('npx',['-y','figma-console-mcp@1.46.0'],{stdio:['pipe','pipe','ignore'],env:{...process.env,FIGMA_ACCESS_TOKEN:''}});
  const pend=new Map();let id=0;
  readline.createInterface({input:p.stdout}).on('line',l=>{try{const m=JSON.parse(l);if(pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}}catch{}});
  const send=o=>p.stdin.write(JSON.stringify({jsonrpc:'2.0',...o})+'\n');
  const req=(method,params)=>new Promise((res,rej)=>{const i=++id;const t=setTimeout(()=>rej(new Error('client timeout '+method)),200000);pend.set(i,m=>{clearTimeout(t);res(m)});send({id:i,method,params})});
  const init=await req('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'live-test',version:'1'}});
  send({method:'notifications/initialized'});
  return {info:init.result.serverInfo,req,call:(name,args={})=>req('tools/call',{name,arguments:args}),stop:()=>{p.stdin.end();p.kill()}};
}
```
