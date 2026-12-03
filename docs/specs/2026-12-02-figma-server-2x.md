# Figma server 2.x, and telling people when versions don't match

Status: built (run live on 2.5.1, 2026-12-02 and 2026-12-03)
Date: 2026-12-02
Issue: #216

## Goal

ThroughLine ships `figma-console-mcp` 2.5.1 (it ships 1.46.0 today) and works with it.
When the server or the Desktop Bridge plugin someone has isn't the one we tested,
ThroughLine tells them once and carries on. It stops only when a tool the step needs
isn't there.

## Non-goals

- **Using the new 2.x tools** (component resolving, adherence audits, Code Connect,
  diagrams). This keeps what we do today working.
- **Choosing a bridge version.** The bridge comes with the server.
- **Stopping servers from overwriting each other's bridge files.** That's upstream's.

## Facts checked

Read from the 1.46.0 and 2.5.1 packages, or run on 2026-12-02.

- 2.5.1 is the latest release. It bundles bridge 2.1.2 and needs Node 20 or newer
  (1.46.0 accepted 18).
- By default 2.5.1 lists 30 tools. Seven that this repo names are missing:
  `figma_arrange_component_set`, `figma_get_file_versions`,
  `figma_get_library_components`, `figma_get_library_variables`, `figma_get_styles`,
  `figma_rename_variable`, `figma_take_screenshot`. Calling one returns
  `Tool <name> disabled`.

  | `FIGMA_TOOLSETS` | Tools listed | Definitions (characters) | Ours missing |
  |---|---|---|---|
  | unset | 30 | 34,437 | 7 |
  | `inspect` | 49 | 62,983 | 3: `arrange_component_set`, `get_file_versions`, `rename_variable` |
  | `inspect,variables,components,docs` | 89 | 135,990 | 0 |
  | `all` | 155 | 283,066 | 0 |

- An agent can switch a group on mid-session with `figma_enable_toolsets`. Our
  subagents can't: their tool lists are fixed and don't include it. The only optional
  tool in a subagent's list is the architect's `figma_get_styles`.
- `figma_get_status` returns, under `transport.websocket`, `bundledPluginVersion` (the
  bridge this server ships) and, per connected file, `pluginVersion`. It adds
  `pluginUpdateAvailable: true` to a file whose bridge is older than the bundled one.
  A newer bridge isn't flagged, on purpose (`computePluginUpdateAvailable`).
- `figma_get_status` doesn't return the server's own version. `figma_diagnose` does.
- Starting any server copies its bridge over `~/.figma-console-mcp/plugin/`. After 2.5.1
  started, three files that had been running 1.41.5 reported 2.1.2, with no re-import
  asked for. Figma's hot reload for development plugins is the likely cause; not
  confirmed. The same would apply to an older server replacing a newer bridge.
- `figma_search_components` now leaves out private and retired components (names
  starting with `_` or `.`, a `Legacy`-style folder, a deprecated tag) unless
  `includePrivate: true` is passed.
- A file pinned with `lock: true` stays pinned when it disconnects. Calls without a
  `fileKey` are refused, and unpinning it while it's closed returns
  `FILE_NOT_CONNECTED`. In 1.46.0 the pin let go.
- The handlers of `figma_execute`, `figma_capture_screenshot`, `figma_reconnect`,
  `figma_get_styles` and `figma_get_text_styles` didn't change (reviewer's comparison
  of the two packages).
- The pairing code in the bridge window is for cloud mode. Local connections, which is
  all ThroughLine sets up, connect without one.

## Decisions

| Decision | Chose | Why | Rules out |
|---|---|---|---|
| Which server to ship | The latest, 2.5.1 | The owner wants the packaged server and bridge on the latest, and ThroughLine updated to work with it | Staying on 1.46.0 and moving later |
| Bridge older than the server expects | Tell the user once how to update it, then carry on | Most server updates don't need a new bridge, so blocking would stop setups that work | Blocking on an old bridge |
| Bridge newer than the server expects | Say nothing | An older server has nothing to offer a newer bridge | A warning the user can't clear |
| Server isn't the one we tested | Say so once, then carry on | People can run their own server next to ours, and our agents accept both | Refusing an untested server |
| A tool the step needs is missing | Stop, and name it | That step can't work | Carrying on without it |
| Which tool groups to turn on | `inspect` alone | It covers the architect's `figma_get_styles` and the library reads at under half the size of the four-group list. The other three tools each have another way: renaming through `variable.name`, the owner naming a Figma version, setting a component set's coordinates by hand | Every tool listed by default |
| How to spot an untested server | Compare `bundledPluginVersion` with the tested one | Every agent already calls `figma_get_status` | Telling apart servers that ship the same bridge (2.1.2 through 2.5.1). `figma_diagnose` could, for one more call and a new permission in three agents |
| Live tests | A script in the repo, `ci/figma-live-run.mjs` | The owner asked for them to be scripted, so each bump gets the same test | Rewriting them by hand each time |

The owner agreed to the tool group and the bridge comparison on 2026-12-02, when asked
about both.

## Open questions

- **How often to review the pin.** Recommended every minor release, sooner for a security
  fix or a bug we've hit. Not answered.
- **Asking upstream not to replace a newer bridge with an older one.** Not answered.

## What shipped

- `.mcp.json` and the Cursor, Codex and generic configs: 2.5.1 with
  `FIGMA_TOOLSETS=inspect`.
- `references/figma-scripting.md`: the versions preflight, reached from the active-file
  preflight every inline command and skill runs, and what to do when a pinned file closes.
- `agents/architect.md`, `figma-executor.md`, `reviewer.md`: the same check, and
  `includePrivate: true` when they search.
- `skills/figma-environment-setup/SKILL.md`: where the bridge file is, no pairing code,
  Node 20. `skills/token-builder/SKILL.md` and `references/figma-component-standards.md`:
  another way for tools that are now off.
- `ci/figma-server-version.test.mjs`: the pin, the prose and the bridge version agree.
- `ci/figma-live-run.mjs` with `ci/figma-live-run.json`, and the bump steps in
  `ci/README.md`.

Live results on 2.5.1 with bridge 2.1.2, through `ci/figma-live-run.mjs`:

"Back to its start" compares page names, the test page's frames, the number of
collections and variables, and the doc kit's mark. It doesn't read styles or other pages.
Drift imports library variables into the product file first, as compose does; they're
invisible and stay.

| Test | File | Result |
|---|---|---|
| `reads` | all three | pass: the agents' 9 tools are listed, a switched-off tool says so and can be switched on, and status has the fields the preflight reads. `figma_get_styles` ran but Figma refused the expired token |
| `component` | Throughline Plugin Test | pass, file back to its start |
| `card` | Zygarden Design System | pass, file back to its start |
| `drift` | Zygarden.gg | pass (233 library variables, build, gate, untracked, clean, broken, gone), file back to its start |

## Where it diverged

- **The review widened Step 2 and Step 3.** The notice first reached only subagents and
  setup, so Cursor and Codex users would never have seen it. It also found that search
  hides private components in 2.x and that a pin now outlives its file.
- **The card and drift tests each stalled once** with the Figma tab hidden, and passed
  with it visible. The card one stopped at the point hidden windows are known to stop.
  The drift one got no answer in 200 seconds, where the server should have timed out at
  30. The Mac may have slept; not established. The script now waits for the tab it
  needs, by timing a timer, because the server's `isActive` isn't the visible tab.
- **Not seen live:** the out-of-date bridge warning. Every open bridge updated itself
  when 2.5.1 started, so there was no mismatch to catch. The fields it reads were
  checked live, and the comparison in the server's source.
- **Not run:** a ThroughLine command typed from start to finish on 2.5.1, and any call
  that needs a working Figma token.

## Plan

### Step 1 — Move the pin and turn on `inspect`

Files: `.mcp.json`, `README.md`, `adapters/` (generated)
Change: `figma-console-mcp@2.5.1`, and `"FIGMA_TOOLSETS": "inspect"` in `env`. Run
`node scripts/adapters/generate.mjs`. In the README's "One local MCP server" bullet, the
new version and that it needs Node 20 or newer.
Verify: `node scripts/adapters/generate.mjs --check` and `node ci/check-pinned-runs.mjs`
exit 0; the Cursor, Codex and generic configs all carry both values.

### Step 2 — The version check

Files: `references/figma-scripting.md`, `agents/architect.md`, `agents/figma-executor.md`,
`agents/reviewer.md`
Change: a preflight section in the reference holding the five rules above, the tested
versions, the fields to read and the words to say. The active-file preflight, which every
inline command and skill already runs, sends them to it. Each agent's preflight step
points to it and passes a mismatch back in its result, so the dispatcher tells the user
once.
Verify: a test fails when the versions in the reference differ from `.mcp.json`
(Step 4); adapters regenerate clean.

### Step 3 — Fix what 2.x makes wrong

Files: `skills/figma-environment-setup/SKILL.md`, `skills/token-builder/SKILL.md`,
`references/figma-component-standards.md`, `references/figma-scripting.md`, the three
Figma agents
Change: setup step 4c gives the manifest path and how to update the bridge, and drops the
pairing code. The Node bullet says 20 or newer. The version-history step says the tool
may be off and falls back to the owner naming a version. Token builder renames through
`variable.name`. The standards reference says `figma_arrange_component_set` may be off.
The agents search with `includePrivate: true`. The scripting reference covers a pinned
file that closes.
Verify: no "pairing code" left in shipped prose; `node ci/validate-skills.mjs` exits 0.

### Step 4 — Keep the tested version honest

Files: `ci/figma-server-version.test.mjs`
Change: the server version in `references/figma-scripting.md` and `README.md` must equal
the pin in `.mcp.json`, the bridge version there must be the one that server ships, and `FIGMA_TOOLSETS` must include `inspect`.
Verify: the test passes, and fails when the pin alone is changed.

### Step 5 — Live run and changelog

Files: `CHANGELOG.md`, this spec
Change: on 2.5.1 with `FIGMA_TOOLSETS=inspect`: every tool in the agents' lists is there;
reads; a component build with bound variables; a doc card; a composed screen with its
gate and drift. Writes only with the owner's OK. Record the results here.
Verify: the results, as run.
