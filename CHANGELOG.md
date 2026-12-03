# Changelog

All notable changes to ThroughLine are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres
to [Semantic Versioning](https://semver.org).

## [Unreleased]

## [0.36.0] — 2026-12-03

**To get this release in Claude Code,** run these in a terminal, then restart Claude
Code. The update command our README gave before only refreshed the list, so use both:

```
claude plugin marketplace update throughline-marketplace
claude plugin update throughline@throughline-marketplace
```

To skip this next time, turn on auto-update: `/plugin` → Marketplaces →
`throughline-marketplace`.

**On Cursor,** re-run the installer. **On Codex or another agent,** re-run it too, then
in the config you added by hand, set the package to `figma-console-mcp@2.5.1` and add
`FIGMA_TOOLSETS` set to `inspect` beside the token.

**Then update the bridge once:** close the Desktop Bridge plugin in Figma and run it
again. If it still shows the old version, import it once more: Plugins → Development →
Import plugin from manifest → `~/.figma-console-mcp/plugin/manifest.json`.

**You need Node 20 or newer.**

### Changed

- **The Figma MCP server is pinned to `figma-console-mcp@2.5.1`** (was 1.46.0). It
  needs Node 20 or newer, and ships Desktop Bridge plugin 2.1.2 (was 1.41.5). (#216)
- **The server lists about 50 tools instead of 130.** Version 2 starts with most of them off,
  and ThroughLine turns on the group it uses. An agent can switch on the others when
  you ask for something that needs them.

### Added

- **ThroughLine tells you when there's a newer version of itself**, with the command to
  get it, when you run `/throughline:start` or `/throughline:design-system-status`. It
  asks the public npm registry for the latest version number and sends nothing about you
  or your project. Set `THROUGHLINE_NO_UPDATE_CHECK=1` to turn it off.
- **ThroughLine says when your Figma server or bridge isn't the one it was tested
  with.** It tells you once, with how to update, and carries on. It stops only when a
  tool the step needs isn't there.

### Fixed

- **The README's update command now updates the plugin.** It only refreshed the
  marketplace list, which left the installed version where it was.
- **Setup no longer asks for a pairing code**, which the bridge doesn't need on your own
  computer, and says where to find the plugin file.

## [0.35.0] — 2026-12-02

**Do this once after updating:** re-import the Desktop Bridge plugin in Figma, from
Plugins → Development → Import plugin from manifest →
`~/.figma-console-mcp/plugin/manifest.json`. This release moves to a newer Figma
server, which comes with a newer bridge. Start your agent once first, so the new
files are there to import.

On Cursor, re-running the installer updates the server for you. On Codex or another
agent, change `figma-console-mcp@1.40.8` to `figma-console-mcp@1.46.0` in the config
you added it to.

### Changed

- **`/throughline:check-figma` measures a focus state drawn as a stroke.** On a
  component set that's already in your library, a focus variant with a visible
  stroke bound to a focus variable now passes the focus check, whether the stroke
  sits inside, centred or outside, and its contrast is measured against your page
  surfaces. A stroke bound to a colour that isn't a focus variable fails, naming
  that colour. A set the checks don't recognise by name, or an interactive Card,
  can be given a kind, by you or by its doc record. ThroughLine's own builds are
  unchanged: an INSIDE stroke is still a fail there. (#169)
- **A state named `focused` counts as `focus`** in the state and focus checks
  and in doc records, the way `checked` counts as `selected`. Zygarden names it that way, so its
  focus variants were read as missing. `focus-visible` still doesn't count. (#169)
- **The Figma MCP server is pinned to `figma-console-mcp@1.46.0`** (was 1.40.8).
  The Cursor, Codex and generic adapters pin the same version. 1.46.0 bundles
  Desktop Bridge plugin 1.41.5 (1.40.8 bundled 1.39.0), so re-import the plugin
  once: Plugins → Development → Import plugin from manifest →
  `~/.figma-console-mcp/plugin/manifest.json`. Fixes picked up along the way:
  - `figma_get_token_values` and `figma_get_design_system_summary` no longer
    report 0 tokens on every file (1.41.2).
  - `figma_analyze_component_set` finds the default variant with `State=Default`
    naming and reports diffs below the first layer, on the variant itself, and
    for non-solid paints (1.41.1 to 1.41.5).
  - Commands no longer queue behind a timed-out `figma_execute`, and the error
    names the request the plugin is stuck on (1.42.1).
  - Security update to `@modelcontextprotocol/sdk` 1.32.1 and zod 4 (1.43.0).

  It also clears the "Plugin update available" banner for anyone who runs
  another client on the latest figma-console-mcp next to ThroughLine: both write
  the bridge to `~/.figma-console-mcp/plugin/`, so the two versions kept
  overwriting each other. Tested in a live Figma session: status probe,
  `figma_execute`, screenshots, `figma_get_variables` (473 variables in 12
  collections) and `figma_analyze_component_set` on a 160-variant Button set.
- **The Figma scripting reference gives the real `figma_execute` time limit.** It
  said calls stop at about 30 seconds whatever `timeout` you pass. With the new
  server the limit is 5 minutes. Large builds should still be split into calls of
  about 30 seconds, because a script that times out keeps running in Figma.

### Fixed

- **Drift reports a component `design-system.json` doesn't list as untracked.**
  Recording a composed screen left it out, so `/throughline:drift` called the
  screen clean without ever checking that component. Screens recorded before this
  pick it up when they're composed again.

## [0.34.0] — 2026-11-06

### Added

- **Drift for screens composed in a product file built on your system.**
  compose-figma now records them (with the product file's key and the pages it
  read library parts from), and `/throughline:drift` checks them in that file,
  without switching to it, through the same library parts and cache. A product
  file that isn't open is reported as not checked, never gone. A screen keeps its
  own entry, so a product file's "Home" no longer collides with the system file's.
  (design-modes phase 1c)

- **`scripts/doc-description.mjs` and `scripts/render-mdx.mjs`.** The Figma
  description and the Storybook MDX are now rendered from the doc record by a
  script, like the doc card, instead of written by hand on every run. The MDX
  renderer reproduces 13 of the sample's 14 files byte for byte (the fourteenth
  differs only by a stray blank line at its end), handles a component with no
  stories file, and escapes `<`, `>`, `{` and `}` in record prose outside code
  spans. The description's hash
  is computed in Node, and its payload proves the text arrived intact. (#188)

### Changed

- **The Figma description template includes the record's `description`
  paragraph** after the summary, as the schema's projection table always said.
- **The MDX fingerprint is documented as the comment on line 1**, which is what
  generated files carry, not frontmatter.
- **compose-figma can install its snippet once per file** through `globalThis`
  instead of pasting it into every call, and `figma-scripting.md` warns that a
  timed-out `figma_execute` keeps running and can leave nodes outside the
  rollback. (#202)
- **The adherence gate looks up line numbers in a per-file table**, so a large
  file with many matches no longer rescans from the top for each one. (#160)

### Fixed

- **A doc card role can name its collection.** When a variable name sits in two
  collections, a primitive and its semantic alias, record the role as
  `{ "collection": "Spacing Semantic", "name": "spacing/space/6" }`. The render
  keeps the exactly-one rule, and its error now names both collections. A bare
  name still works when it's unique, so existing manifests are unchanged. (#191)
- **Two component sets with the same name no longer resolve to the first one.**
  compose-figma picks the set that has every property and slot the screen names,
  and otherwise returns an `ambiguous-component` error listing each set's page (or
  library key) and properties, instead of failing every `Label` on an older
  `Button`. A screen composed earlier from a description that fits both sets now
  shows in `/throughline:drift` as broken with that error, since the first match
  it was built from was a guess. (#202)
- **The screen gate finds a named screen inside a container frame**, the way many
  files keep a flow (a `Pre-Launch` frame holding its screens). (#202)
- **`design-workspace.mjs system keys` keeps the manifest's indent and final
  newline**, so recording the keys is a one-field diff. (#202)
- **The doc card checks every `Status` variant of the kit header** against the
  card's fill, not only the default one, so a `deprecated` header restyled to
  match the card is refused and named. (#198)

## [0.33.1] — 2026-11-06

The README, the npm page and the plugin's own entry points now tell one story:
ThroughLine scaffolds an agent-friendly design system in Figma and code, then designs
high-quality screens with it, or on the library your team already uses. Copy and
routing only; nothing new is built.

### Changed

- **The README's modes say what 0.33 does.** Mode 1 covers your system's own file
  and a product file built on it; mode 2 is the way in for a team with a library,
  and its text styles work; the roadmap drops what has shipped.
- **`/throughline:start` asks which way in first.** Building a system runs setup as
  before. Designing on a library only connects Figma, writes no
  `design-system.json`, and sends you to `/throughline:compose-figma`.
- **`/throughline:design-system-status` knows a library folder.** With
  `design/workspace.json` and no `design-system.json`, it says mode 2, names the
  file and libraries, and points at compose-figma and the gap report instead of
  system setup.
- **The mode line compose-figma prints uses the README's numbers.** "Mode 1:",
  "Mode 2:", "Mode 3:", and "lowered from mode 1", not letters.
- **The npm description and the Codex and generic adapters** carry the new line,
  and `package.json` gains keywords.

The plugin directory listing's description and keywords stay as they are while the
listing is in review, and change in a later release.

## [0.33.0] — 2026-11-02

Open a product file that uses your ThroughLine system as its Figma library, and
`/throughline:compose-figma` now holds it to the system's rules, not a library's.

### Added

- **Mode a in a product file built on your system.** When the open file isn't the
  system's own but has the system's variable collections connected as a library,
  compose-figma runs in mode a: the system's components, variables and text styles
  only, no raw values, and anything missing recorded as a gap in
  `design-system/gaps.json`. Drift for these screens comes later.
- **`figma.collectionKeys` in `design-system.json`**, and `design-workspace.mjs
  system keys` to record it. It's written on every compose in the system file, or
  after you say which connected library is your system. Collection keys survive a
  rename; library names don't.
- **Library text styles.** In mode b and in a product file built on your system,
  text styles the library already uses on the loaded pages can style new text.
  They're applied as they are, never imported.

### Changed

- **The library cache lives under `design-system/`** when the folder holds
  `design-system.json`, and a system repo gets nothing under `design/`.
- **A library variable that can't be imported is skipped once**, not on every run,
  until the library is read again in full.
- **`design-workspace.mjs cache missing --from`** checks its input and says what's
  wrong, rather than throwing.

## [0.32.1] — 2026-10-30

ThroughLine started as a way to build a design system. It's a design team now, and
the README finally says so.

### Changed

- **The README leads with design, not just the system.** A new "Design with what
  you have" section walks through the three modes: your ThroughLine system, a
  Figma library you already use (new in 0.32.0), and nothing at all
  (planned). The command table, the compose-figma notes, who it's for and the roadmap
  all catch up, and the roadmap names what's left of design modes.
- **A new description, in the directory, on npm and in the Codex and generic adapters.**
  `plugin.json`, the marketplace, `package.json` and the Codex and generic
  indexes all say ThroughLine designs screens on your system or your
  team's library, as well as building the system.

## [0.32.0] — 2026-10-30

`/throughline:compose-figma` no longer needs a throughline system. Open a product
file built on someone else's Figma library and it composes from that library
first, using the file's own components and variables only where the library has
nothing. This is phase 1 of design modes (`docs/specs/2026-10-30-design-modes.md`).

### Added

- **Mode detection.** Every run starts by working out what the open file has and
  says it in one line. Mode a is a throughline system's own file and works as
  before. Mode b is a file on a connected library, or one with only its own parts.
  The open file decides, so a product file that uses your system as a library is
  mode b, and its gaps still land in your system's gap file. You can ask for a
  lower mode, never a higher one. Mode c (nothing at all) says it isn't built yet
  and stops.
- **Mode b in compose-figma.** Library components come from the library
  instances already on the page, with every property and variant. The library
  wins a name clash with a local copy, and the report lists every local part a
  screen used. Library colours, spacing and radii come from a cache,
  `design/library-cache.json`, built 20 variables at a time with every alias
  followed to a real value. A build that finds the library has moved refreshes the
  cache and says so.
- **Raw values in mode b, and only where nothing else fits.** A colour, gap,
  radius or padding side can be `{ raw: … }` when no variable holds that value.
  One a variable does hold is refused, and the error names the variable to use.
  Every raw value is listed, and the gate reports each one as an advisory, not a
  pass.
- **`design-workspace.mjs`** keeps mode b's records in `design/`: the file, the
  library links you've given, and the cache. `tokens` hands the library's values
  to the gate in the shape it already reads. A read that timed out halfway isn't
  mistaken for a full one: `cache missing` names what never arrived, and the next
  run fetches just those.

### Changed

- **The gate counts library values.** Pass `libraryTokens` and a raw value a
  library variable holds fails, naming it. Without them, a file whose variables
  all live in a library still fails as inert, as before.
- **gap-report finds mode b's gaps.** With no `design-system.json` in the
  directory, it reads and writes `design/gaps.json`.
- **The reviewer and the shared preflight stop blocking without
  `design-system.json`.** They use its key only when it names the open file, then
  `design/workspace.json`, then the open file itself.
- **Keep the file in front.** Importing library variables hangs while the Figma
  file sits behind another tab, so compose-figma asks for it to be the tab in
  front before it reads the library.

## [0.31.0] — 2026-10-28

Doc cards stop being a component set with one scripted band. They open with a
header your designers own, then bands. This is step 1 of v5: later steps add
bands to the same frame.

### Breaking

Two things stop a doc card render until you deal with them.

- **Five more doc card roles.** `figma.docCardVariables` gains `surfaceBand`,
  `surfaceHeader`, `textOnHeader`, `radiusBand` and `toneCaution`, and the new
  `figma.docCardTextStyles` records four text styles. A render with any of them
  missing stops and names it. The builder's setup has you pick each once and
  writes it back. `schemaVersion` is now 8; the migration only adds fields.
- **Four statuses, and only four.** The header's `Status` variant knows
  `draft`, `beta`, `stable` and `deprecated`. When a render creates a card's
  header (every v4 card's upgrade, and a new card), a manifest status outside
  those four, like a legacy `final`, stops that card and names the value. Fix it
  in `components.meta`.

### Changed

- **Doc cards v5, step 1: the documentation pilot layout.** A card now opens
  with a `_Doc/Header` instance from a doc kit the renderer draws once and
  designers own, then a Specimen band around the live set, then a Usage band.
  Cards are found by a tag on the card frame, so `doc-card-payload.mjs` takes a
  component name; an untagged v4 card takes `--node-id` once. Finalize sets the
  header's `Status` variant with `--status`, instead of hunting for a chip and
  rebinding its fill. `surfaces.docCard` gains a `recordHash` that Node predicts,
  and the renderer is now `"5"`, so v4 cards report `layout-upgrade-available`.
- **The header has to stand apart from the card.** A header whose fill matches
  the card's stops the render. Under 3:1 the render carries on and the summary
  reports `headerContrast`. You hear about it in one line, and a restyle is only
  suggested when that render just drew the kit. A new kit's header gets the
  same `radiusBand` corners as the bands.
- **Refreshing a doc with `/document-component` asks less.** It only interviews
  on blocks that are new or whose contract changed. `updatedAt` moves only when
  the content did, so a refresh that changes nothing re-renders nothing. A lint
  warning on a block you already cleared goes in the closing summary, not back
  into the interview. A screenshot is taken only when the render changed the
  card's layout.
- **What to do when a render stalls.** A Figma window that's hidden or covered
  stalls the render's font loading. The builder now says to keep Figma beside
  the terminal for the whole run, and after a timeout to read the card before
  re-running.

## [0.30.5] — 2026-10-15

### Changed

- **A new description, in the directory and in Claude Code.** The listing reads
  `plugin.json`'s description, which still pitched the 0.1 plugin: Figma to
  Storybook and nothing after. It now says what ThroughLine is today, and so do
  the marketplace's two descriptions.

## [0.30.4] — 2026-10-15

ThroughLine plans its own big changes now, and the README finally says everything
it does.

### Changed

- **No more hand-off to Superpowers.** When a step grows into a real project, the
  skills used to pass the planning to Superpowers if it was installed, and could
  suggest installing it. They now always plan with ThroughLine's own protocol, and
  recommend nothing.
- **The plugin's home is [radicool.studio/throughline](https://radicool.studio/throughline).**
  `plugin.json` and `package.json` point there, and so does the README.
- **The README catches up.** A command table with all ten commands, new
  Documentation and Checks sections for what was only in the changelog until now,
  the screen and drift paragraphs moved out of the install steps, and the Works
  well with section gone.

## [0.30.3] — 2026-10-15

### Fixed

- **The Figma server now starts in Cowork.** Cowork can't ask for plugin settings,
  and it skips any server whose setting has no default, so the optional Figma token
  kept `figma-console` from starting there at all. The token setting now defaults to
  empty, which the server treats exactly like no token. In Claude Code, leaving it
  blank now means no token, rather than whatever an unset value resolves to.

## [0.30.2] — 2026-10-15

### Fixed

- **The hero image no longer reads as an install-time risk.** The plugin directory
  flagged `docs/assets/hero.png` for a download-and-run command: by chance, its
  compressed pixels contained the bytes `IeX`, which a scanner reads as PowerShell's
  `iex`. The three shipped images are re-encoded with identical pixels, and a test
  now fails if any image spells a command or carries text chunks again.

## [0.30.1] — 2026-10-15

Two fixes from the plugin directory's review, one of them a real bug.

### Fixed

- **The Figma agents now get their Figma tools when ThroughLine is installed as a
  plugin.** Claude Code names a bundled server's tools
  `mcp__plugin_throughline_figma-console__…`, and the architect, figma-executor and
  reviewer agents only listed the plain `mcp__figma-console__…` names. On a machine
  with just the plugin, they started with no Figma tools at all. Each now lists
  both, and a test keeps the two lists in step.
- **The README and icon images no longer carry metadata.** A text chunk in the icon
  and case-study image, and a 29 KB provenance block in the hero image, read to the
  directory's scanner like code an image might run. The pixels are unchanged.

## [0.30.0] — 2026-10-15

A designer adds an `Active` state to Button. The docs never hear about it, and the
code Button never gets it. Drift now catches that too.

### Added

- **Components in `/throughline:drift` (#46).** Each component is held against its
  doc record, the one thing Figma and code are both meant to follow:
  - **Figma.** With the bridge open, it names the variant options and states a
    Figma component has that its record doesn't, and the other way round, and the
    fix: fold them in with `/throughline:document-component`, or put Figma back.
    An axis with the same options under two names (`side` in the docs, `Placement`
    in Figma) is called out as a rename, so nobody ends up with both.
  - **Code.** The code builder now stamps each component's code with the shape of
    the record it was built from: its variants, states and tokens, not the wording.
    When the record moves past that, the code is **behind**. This runs in
    `drift:check`, so it works in CI without Figma.
  - **What it doesn't do.** It doesn't read your code. "Behind" means the code
    wasn't rebuilt since the record changed, not that it's wrong, and nothing new
    fails a build. Code built before this release has no stamp until the next
    build, or until you say it matches with `drift-check.mjs stamp-code`.

## [0.29.0] — 2026-10-14

Composing a screen used to be the end of the story. Then the system kept moving,
and nothing noticed. Now something does.

### Added

- **`/throughline:drift` tells you what moved under the things you built (#44,
  #46).** Three kinds of drift, each with the command that fixes it:
  - **Screens.** Both composers now record every screen they build, with what it
    used. A screen is **broken** when something it uses is gone (a variant that was
    removed says which options are left), **stale** when a component's contract
    changed since (its variants, states or tokens, not a reworded summary), and
    **released** when a person took the file or frame over.
  - **Token output.** Each `/throughline:sync-figma-tokens` now stamps the files it
    wrote. A generated file someone edited by hand shows up before the next sync
    quietly overwrites it. The Style Dictionary config and `package.json` are left
    alone, since you edit those on purpose.
  - **Figma variables.** With the bridge open, it tells you which variable
    collections changed since your last sync, so you know it's overdue.
- **`drift:check`.** The code half is a plain script, installed with the
  documentation scripts, so it can run in CI. It fails on a broken screen or an
  edited token file.
- **`/design-system-status` shows a drift line.**

### Changed

- **The documentation scripts are fifteen files and six npm scripts.**
  `drift-check.mjs` joins them, with the two files it needs. A refresh through
  `/document-component` picks them up.

### Not yet

- **A Figma component changing while its code counterpart doesn't.** That needs a
  link between the two that's stronger than a shared name. It's on the roadmap.

## [0.28.1] — 2026-10-14

Two fixes from running the gap report live in Figma.

### Fixed

- **The screen gate now suggests the variable you'd actually use (#173).** When a
  gap, padding or radius was hardcoded, the gate only offered variables that hold
  the number directly. On the sample file a raw 16 px gap said "bind space/4" and
  never mentioned `space/gap/md`, because that one gets its 16 by pointing at
  `space/4`. Number variables now follow those links the way colours already did,
  so the same gap says "bind space/4, space/inset/md, space/gap/md".
- **`compose-figma` asks about a missing component once.** It used to ask before
  building and again when the build refused it. Now it keeps the component in the
  plan and asks once, on the build's error. Both composers also stop guessing what
  a missing component would be built from: they record that only when it's clear.

## [0.28.0] — 2026-10-14

Both composers already refused to fake a component you don't have. Then the
refusal scrolled off the top of the chat and nobody saw it again. Now it's kept.

### Added

- **`/throughline:gap-report` shows what your screens asked for and didn't get
  (#43).** Every time `compose-code` or `compose-figma` hits a component or icon
  your system doesn't have, it writes it to `design-system/gaps.json` once you've
  decided what to do about it. It records the screen that asked, what the screen
  needed it for, and what you did instead. Three things come out of it:
  - **A ranked list.** Open gaps sorted by how many screens hit them. A screen
    composed on both sides counts once, and re-running a screen doesn't count
    twice.
  - **A draft request for each.** What it's for, what it would be built from, and
    how people got by without it, ready to paste into your own tracker. Nothing
    gets filed for you.
  - **A docs signal.** When most of the asks for it got by with the same existing
    component instead, the report says so. That usually means the component exists and its
    `whenToUse` doesn't say when to use it.

  You triage each gap as `build`, `exists` or `dropped`, and the command offers
  `new-component` or `document-component` as the next step.
  `/throughline:design-system-status` now shows the open count. The file is plain
  JSON meant to be committed, so a whole team's screens add up in one place.

### Fixed

- **"Did you mean" only suggests names that are actually close (#174).** Asking
  for a `DatePicker` used to suggest Spinner, Textarea and Avatar, because the
  composers always offered three names. A name now has to be a typo away, contain
  the other, or be an abbreviation of it (`md` for medium, `Btn` for Button).
  Otherwise you get none, which is the honest answer for a component you don't
  have.

## [0.27.0] — 2026-10-13

0.26.0 composed a screen in Figma. This one does it in code. Ask for a screen and
the agent checks its plan against your system before writing a line, writes one
file that uses only your components and your tokens, and gates that file before
you see it. The rule on gaps is the same on both sides: a component you don't
have gets reported, not faked.

The first live run caught me out. A fresh agent pulled an arrow icon from
`lucide-react`, and the gate waved it through. It doesn't now.

### Added

- **`/throughline:compose-code` writes a screen in your app from your design
  system (#41).** It's React for shadcn and Tailwind systems, one screen per run,
  written to a path you name. Three checks hold it to the system:
  - **The plan is checked before any code exists.** The agent lists the
    components it means to use and the variants it will set. A component you
    don't have, an axis it doesn't have, or a value that axis doesn't take all
    come back at once, with the nearest names you do have. Nothing is written
    until you decide.
  - **Every value is a token.** Colour, spacing, sizing, type size and weight are
    written as your token variables or the utilities your preset generates from
    them. A raw hex fails even when no token matches it, and so does Tailwind's
    own `gap-4` or `text-lg`, since those are Tailwind's numbers, not yours.
  - **Nothing off the plan.** A hand-built `<button>` or `<input>`, a component
    from your package the plan didn't list, or an import from anywhere but your
    system's package and React fails the gate. That last one is the icon the live
    run caught. A lookalike built from plain `div`s still gets past it, so the
    command tells the agent never to build one.

  The gate also checks the file's first line, which marks it as composed for
  this screen.

  It never overwrites a file a person wrote. A re-run replaces a file only when
  its first line marks it as composed for the same screen. A failing file gets
  three tries, then stops and stays put with its failures listed. It doesn't touch
  your router; the report tells you where to mount the screen.

### Changed

- **`scripts/lib/figma-compose.mjs` now ships in the Cursor, Codex and generic
  installs.** `compose-code.mjs` borrows its nearest-name matching, so both
  composers suggest alternatives the same way.

## [0.26.0] — 2026-10-13

Last release taught the plugin to read your screens. This one lets it make them.
Ask for a screen and it builds one in Figma from your own components, bound to your
own tokens, checks it with the same gate, and only then gives it a name. Two things
it refuses to do: draw a component you don't have, and overwrite a screen a person
made. Getting there took two bugs I wouldn't have found without running it live.
A fresh agent following only the command's instructions found the second one on
its first try.

It also carries a smaller fix for doc cards: one command now builds the render
call, so a card no longer depends on pasting 25 KB by hand.

### Added

- **`/throughline:compose-figma` builds a screen from your library (#42).** You
  describe the screen and the agent plans it in your file's own names: the
  component sets and their properties, your colour, spacing and radius variables,
  your text styles. Then one tested script places real instances and binds every
  value, so nothing is hardcoded. Three things happen before you see it:
  - **Everything is checked before anything is drawn.** An unknown component,
    property, variable or style comes back as a list of errors, and the file is
    untouched.
  - **A missing component is a gap, not a lookalike.** Ask for a DatePicker your
    system doesn't have and you're told so, with the nearest names it does have.
    You choose whether to drop it, swap it or stop.
  - **The screen gate runs before it's named.** It builds into a `WIP:` frame,
    runs the 0.25.0 checks, and only a passing screen is finalized. A re-run
    replaces a screen it composed itself, in place, and never one a person made.

  It fills slots too, so a card or a modal can hold real content. On the sample
  file a sign-in screen builds in about 130 ms.
- **`scripts/doc-card-payload.mjs` builds the doc-card render call for you.** Rendering
  a card meant splicing the record, its fingerprint, nine variable lookups and a
  ~25 KB generated snippet into one `figma_execute` call by hand. Now one command
  writes that body to a file and prints the `renderHash` the render should return,
  so a payload that got mangled in transit shows up as a hash mismatch instead of
  a quietly wrong card. `/throughline:document-component` and `component-builder`
  use it.

### Changed

- **The screen gate now reads content placed in a component's slots.** Before, a
  card someone filled by hand was invisible to `/throughline:check-figma`: only the
  card itself was read. Now whatever's added to a slot is checked like the rest of
  the screen, while the component's own placeholder is left alone. Neither
  Zygarden's nor 01. Design System's screen pages use a slot, so their counts
  didn't move.
- **A misnamed status chip now gets a named fix.** The builder still refuses a
  header it can't read, but when the title row has no `Status Pill`/`Status` node
  and exactly one frame there wraps a single text node, the error names that
  frame — id, name and label — and says to rename it `Status Pill`. The legacy
  Select Menu card in the sample repo failed exactly this way. Render output is
  unchanged, so `DOC_CARD_RENDERER_VERSION` stays `'4'`.

## [0.25.0] — 2026-10-13

Every Figma check this plugin had ran on a component it had just built. The
screens your team assembled by hand, and the library you already had, were never
looked at. Now one command reads them, without touching the file. The first runs
on two real systems found 8 components detached from the library on one, and 28
hardcoded gaps the tokens already covered on their two template pages. They also turned up two
ways the gate itself was wrong, both narrowed before it shipped.

### Added

- **`/throughline:check-figma` checks what's already in Figma (#40, #170).** Until
  now every Figma check ran on a component the plugin had just built. Screens
  assembled by hand, and the library you already had, were never looked at. The
  new command reads a page of screens and fails three things: a frame someone
  detached from a component, a colour that's hardcoded when a colour token has
  that exact value, and a gap, padding or radius in the same state. Each failure
  names the token to bind and links to the node. A hardcoded value no token has is
  listed as an advisory, not a failure, for the same reason the code gate does it:
  it might be a deliberate one-off. The same command runs the state, focus-ring and
  focus-contrast checks over your existing component sets. It never edits the
  file. What it can't see yet: a frame drawn from scratch to look like a
  component, variables that live only in a published library, and focus states
  drawn as an inside border (#169).

## [0.24.0] — 2026-10-13

0.21.0 checked that every focus state has a ring. It never asked whether anyone
could see it. Now a Figma build measures each ring against the surfaces it sits
on, at WCAG's 3:1, in every mode, and stops when it falls short. The first live
run found a real one: Zygarden's light-mode focus colour is 2.37:1 on its own
canvas. The same release fixes the focus check for systems that name their focus
colours like `border-primary-focus`, which it used to reject outright.

### Breaking

- **A focus ring nobody can see now stops a Figma build (#158).** The focus check
  asked whether a ring exists. Now the same script also asks whether you can see
  it: each ring colour against each page surface the architect names, at WCAG
  1.4.11's 3:1, in every mode. Below that, the executor returns `BLOCKED` straight
  away instead of retrying, because the fix is a token value and no rebuild
  changes it. Neither the executor nor an inline build will edit a variable to get
  past it. The architect's spec gains a `surfaces` field, colour-variable names
  like `color/bg/canvas`. Until a spec names them, the check skips and says so,
  so a build from an older spec isn't blocked. Surfaces have to be local variables
  in the file. A pass is recorded as the attested check `focus-contrast`. Measured
  before it shipped: Zygarden's light-mode ring is 2.37:1 on its canvas, and the
  sample's ring on its muted surface is 2.997:1, which fails.

### Fixed

- **A focus colour named like `border-primary-focus` now counts as a focus
  variable.** The focus check only accepted `focus` as a whole `/` segment, so a
  system that names its roles `interaction/border-primary-focus` or
  `border/greyscale-focus`, as 01. Design System does, failed every component
  build however correct the ring was. `focus` now counts as a whole word anywhere
  in the name, split on `-`, `_`, spaces and camelCase. `color/bg/focused` still
  doesn't.

## [0.23.0] — 2026-10-11

The three Figma checks that can stop a build used to be paragraphs the model
rewrote every run, in three places, with no test. Now they're one script, built
from tested code, and both the executor and the inline build run it as written.
The first live run on the sample file found a rule that was wrong, and it was
0.22.0's: a Checkbox that keeps "checked" on its own axis failed for a state it
had. That's fixed here too.

### Breaking

- **Figma builds are now checked against what was built, not only the spec.**
  After a component build, the executor and the inline path read the set back and
  fail it unless its variant combinations are exactly the spec's matrix (axis
  names and values compared ignoring case and punctuation), its state axis holds
  every state the table owes plus `default`, and every focus variant carries its
  framework's ring. A deliberately sparse set now fails, as it did under the old
  count check. A build that drifted from its spec used to pass if the spec was
  right.

### Fixed

- **A choice control can carry `selected` on its own axis in Figma.** 0.22.0
  required a `selected` value on the `state` axis, so a Checkbox or Switch built
  with a separate `checked: false | true` axis, as the sample file's are, failed
  the state check. An axis named `selected`, `checked` or `on` now satisfies it.
  Found in the live run.

### Changed

- **The Figma stop conditions are one committed script.** The COMPONENT_SET,
  state and focus checks used to be prose the model rewrote every run, in three
  places. They're now `references/figma-checks.md`, generated from a pure checker
  (`scripts/lib/figma-checks.mjs`, with a fixture per recipe branch) and the state
  table, and CI fails when it goes stale. The architect's spec gains a
  `controlLayer` for wrapped controls such as an Input with a label. Only the
  `shadcn` recipe has been run against a live Figma file; `mui`, `vanilla-css`,
  `tailwind` and the skip path are tested on hand-written fixtures only.

## [0.22.0] — 2026-10-07

Two checks decided which states a component owes, and they disagreed. A Switch
with no focus state passed in Figma. A Chip with no Selected state passed in code.
Now there's one list, generated from code and read by both, which is why this is
a minor release: it can fail a build that passed yesterday. The rest closes gaps
the same review found. The architect checks which Figma file is open, Style
Dictionary is pinned, and setup runs on your model instead of Haiku.

### Breaking

- **The CLI and Figma state checks now read one list (#159).** `references/state-baseline.md`
  is generated from `scripts/lib/component-states.mjs`, and `figma-executor` and its
  `focus-indicator` check read it. In the CLI, `verify:check` now also requires
  `selected` on checkboxes, radios, toggles, switches and chips, so a Chip without it
  fails `state-incomplete`. In Figma, a Switch or TextInput now owes its baseline
  states and a focus ring (TextField already did), and a Switch also owes
  `selected`, so one built without them returns `BLOCKED`.
  A recorded `checked` or `on` counts as `selected`, since that's what shadcn and
  Radix call it. Measured in `docs/notes/2026-10-07-state-list-measurement.md`.

### Fixed

- **The architect and reviewer now check which Figma file is active.** The executor
  already did, but the architect read variables, styles and components from whichever
  file happened to be open and could plan a spec with the wrong token names. Both
  agents now return `BLOCKED` naming the two files on a mismatch, since neither can
  navigate. The preflight test now covers agents as well as skills and commands.

- **Style Dictionary is now pinned, and the pinning gate sees install lines.**
  `token-sync-layer` said only "install Style Dictionary v4", so a consumer got
  whatever release was newest. It now installs `style-dictionary@4.4.0`, the
  version the generated config is verified against. `ci/check-pinned-runs.mjs`
  also fails on `pnpm add`, `npm i`, `npm install`, `yarn add` and `bun add` lines
  that name a package without an exact version.

### Changed

- **Setup no longer pins Haiku.** Setup is the most failure-prone conversation
  (permission errors, pairing codes, connection failures), so it now runs on your
  session's model like every other skill. The skill check now fails any skill or
  command that sets a `model:`, so a pin can't come back.

## [0.21.4] — 2026-10-07

An outside review of the whole plugin found places where the prose promised more
than the code did. Most were wording. One wasn't: the token-removal guard only read
TypeScript, so it could delete a token that a stylesheet still used. This release
fixes all of it before the directory takes another look.

### Fixed

- **README and setup prose no longer overclaim.** The reference-doc count is gone,
  setup is described as pinning Haiku, setup's "every other Figma skill checks
  liveness" is now true (the audit and Storybook skills gained the check), and the
  accessibility gate is described as unit-tested rather than proven on a real app.
- **Setup no longer offers an "Official Figma plugin" fallback.** No agent or
  bundled MCP server supported it, so choosing it dead-ended at the first skill
  that writes. Console MCP is now the only path, and an existing
  `"official-plugin"` value in `design-system.json` is documented as unsupported.
- **The README no longer says the Figma access token is required.** It is
  optional, and setup now lets you skip it. Without it you work through the
  Desktop Bridge alone and lose only the REST-only calls, like reading a
  published library.
- **The token-removal guard now reads stylesheets and HTML, not just `.ts` and
  `.tsx`.** A token referenced only from a `.scss`, `.css` or `.html` file was
  reported as unused and removed. The guard now scans every file type the shared
  walker does.

## [0.21.3] — 2026-10-06

Anthropic's reviewer turned down 0.21.1: the plugin "runs a package without an
exact version … in its MCP launcher or in its skill or script text." The
launcher was already pinned. The rest wasn't, because the marketplace source is
`./`, so the whole repository is the plugin and the review reads all of it.

### Changed

- **Every package the repo runs is pinned to an exact version.** The README and
  `scripts/README.md` install with `npx @radicool/throughline@0.21.3 init`. The
  release workflow installs `npm@12.2.0` instead of whatever npm was newest. A
  test fixture and the old design docs under `docs/superpowers/` stop naming
  "latest" tags and `^` ranges. Where a doc quoted the never-published unscoped
  install command, it now names the `throughline init` command, so nothing
  points `npx` at the unrelated package that owns the `throughline` name.

### Added

- **`ci/check-pinned-runs.mjs`, a CI and release gate.** It fails on any
  `npx`, `bunx`, `pnpm dlx`, `yarn dlx`, `npm exec`, `uvx` or `pipx run` without
  an exact version in any tracked file, and on any `@latest` or `@^`/`@~` range.
  It also fails when the README's pinned install version differs from
  `package.json`, so every release has to bump it.

## [0.21.2] — 2026-10-02

What the directory review asked for after 0.21.0. One change reaches you if
you already set a Figma token, so read the first item.

### Changed

- **Claude Code now asks for your Figma access token instead of reading it
  from your shell.** The token is a plugin setting: masked when you type it,
  kept in your system's secure credential store, and optional. Leave it blank
  and ThroughLine works through the Desktop Bridge, the same as before. To set
  or change it, run `/plugin`, open **Installed**, pick ThroughLine and choose
  **Configure options**. If you had `FIGMA_ACCESS_TOKEN` exported in your shell,
  the plugin no longer reads it. Put the same token in that field once. The
  Cursor, Codex and generic adapters still read `FIGMA_ACCESS_TOKEN` from the
  environment, because they have nowhere else to keep it.

### Added

- **An icon** at `.claude-plugin/icon.png`, for the directory listing.
- **A privacy policy link** in `plugin.json`, pointing at
  [radicool.studio/throughline/privacy](https://www.radicool.studio/throughline/privacy).

## [0.21.1] — 2026-10-01

Getting ready for Anthropic's plugin directory. Nothing about how ThroughLine
builds changes.

### Changed

- **The Figma MCP server is pinned to `figma-console-mcp@1.40.8`.** It used to
  launch `@latest`, which the directory doesn't accept, and which meant every
  install could pick up a different server. 1.40.8 is the current release, and it
  bundles the same Desktop Bridge plugin (1.39.0) as the releases before it, so
  there's nothing to update in Figma. Upgrading the server is now a deliberate
  version bump, tested in a live Figma session first. The Cursor, Codex and
  generic adapters pin the same version.

### Added

- **The README says what ThroughLine runs on your machine**: one local MCP
  server, the files it writes, and Chromatic uploads only if you set them up.
- **Listing details.** `plugin.json` gains `displayName`, `homepage` and
  `repository`, and the marketplace gains a description.

## [0.21.0] — 2026-09-30

### Breaking

Two things can turn a green run red on upgrade. Read these before you do.

- **Your next doc-script refresh adds two accessibility rules to
  `adherence:check`.** `unnamed-control` fails an icon-only button with no
  accessible name, and `colour-only-status` fails a badge that carries status in
  colour alone. Both are described under Added below. They abstain rather than
  guess, and measured on throughline-ds they made no wrong failures, but a real
  bug in your app will now fail the run. `--skip` switches either one off.
- **A Figma component build stops on a focus variant with no ring**, or, for an
  `mui` input or a `vanilla` control, without its framework's focus stroke. This covers
  Buttons, Inputs and choice controls, on `shadcn`, `tailwind`, `mui`,
  `vanilla-css`, `vanilla` or an unset framework. A component built before this
  release isn't checked until it's next rebuilt or touched. When it is, a ghost or
  link variant that never got a ring will stop the build until it has one.

### Added

- **Two accessibility rules in the adherence gate (#140).** `unnamed-control`
  fails a Button or IconButton with no accessible name, like
  `<Button><TrashIcon /></Button>`. `colour-only-status` fails a Badge whose
  status is carried by colour alone, like `<Badge tone="danger" />` when its doc
  record declares `tone`. Both can fail
  a run that passed before. They read JSX in script files only, and they abstain
  instead of guessing: on a `{...props}` spread, on a label-like prop inside the
  element, and on any unknown prop of an element with nothing inside it. Icon
  props (`icon`, `leadingIcon`, `trailingIcon`) are never the label, so
  `<Button trailingIcon={…} />` with no `aria-label` fails. The report prints a
  new `a11y:` line with how many elements each rule checked and abstained on.
  Switch either off with `--skip`. Measured on throughline-ds: 24 elements checked
  and no failures of any kind. The corpus held no real bug to catch, so catching
  one rests on the unit tests (`docs/notes/2026-09-30-accessibility-usage-rules-measurement.md`).
- **`archetype` in the docs index.** `docs:digest` now carries each record's
  `archetype`, or `null`, so the adherence gate can target a component that
  doesn't carry a standard name.
- **Figma builds check every focus ring, and stop on a missing one (#140).**
  Buttons, inputs and choice controls (checkbox, radio, toggle, chip) are read
  back after they're built. Every focus variant must carry a visible ring bound to
  a focus variable, such as `border/focus` or `color/focus/ring`. An `mui` input
  or a `vanilla` control carries its framework's focus stroke instead. A variant
  without one stops the build, naming the variant. That covers `shadcn`,
  `tailwind`, `mui`, `vanilla-css`, `vanilla` and an unset framework, and every
  other framework is skipped. `figma-executor` and an inline `component-builder`
  run the same check, and a pass is recorded as the attested check
  `focus-indicator`. Components built earlier are checked the next time they're
  touched, never swept. Proven live on 2026-09-30: a `Chip` passed, and a
  `Toggle` whose ghost focus variant had no ring came back `BLOCKED`.

### Fixed

- **`verify:check` prints attested checks (#138).** The report was documented to
  show an agent's attested checks on its informational lines, and didn't show
  them anywhere. A person reading the report couldn't see what a stage claimed to
  have checked. Each one now prints as `~ [attested] <stage> · <subject> — <check>
  <result>: <evidence>`, and still never decides the run.
- **Every recording stage's entry list names `at`.** The recorder requires a
  timestamp, and the field lists in `token-builder`, `token-sync-layer`,
  `component-builder` and `storybook-chromatic-builder` all left it out, so an
  entry built from the list alone was refused.

## [0.20.0] — 2026-09-29

### Breaking

Three things can turn a green run red on upgrade. Read these before you do.

- **A token build now fails on a colour pair that misses WCAG AA.** Contrast used
  to be a warning. It's a stop condition now, checked per mode, so a system that
  clears in light and fails in dark fails. The details are under `color-contrast`
  below. Measured on throughline-ds, four of sixteen pairs fail, two of them in
  shipped components, so expect this one to fire.
- **Your next doc-script refresh installs two new gates.** The documentation set
  grew from five files to twelve, and from three npm scripts to five.
  `/document-component` refreshes the whole set, so an existing
  repo gets `adherence:check` and `verify:check` registered for the first time.
  Both carry placeholder paths and a `--package` specifier that have to be
  swapped for the repo's real ones. The command now says so, and
  `scripts/README.md` has the rules. Left as placeholders, they fail every run.
- **`walk`'s second parameter is now an options object** (`{ excludes,
  fileFilter }`) in both `grep-color-usage.mjs` and `guard-token-removal.mjs`.
  The positional `walk(root, excludes)` is gone. Both scripts still export `walk`
  and `DEFAULT_EXCLUDES`, and `SOURCE_EXT` is available from
  `lib/source-scan.mjs`. Output is unchanged, byte for byte against the previous
  release on a real repo: 2083 colour matches across 58 files and 216 guard
  findings. `guard-token-removal.mjs` now imports `lib/source-scan.mjs`, and
  `token-crosswalk-builder` copies it. A repo that refreshes the guard without
  it gets an import error.

### Added

- **`scripts/validate-adherence.mjs` — a code adherence gate (#39).** Reads a
  design system's own records and fails a build when consuming code has drifted
  from it: a component that is not in `design-system.json`'s `components.built`,
  a literal variant value outside the set the docs index declares, a colour
  literal that a token already holds the exact value for, or a spacing, radius
  or type literal a token already holds, in the same category. Installed as
  `adherence:check` alongside the documentation scripts.

  **It is not wired into any existing script automatically.** Nothing runs it
  unless a repo registers it, and the registration in `scripts/README.md` carries
  placeholders — the UI package's specifier for `--package`, and `--root` /
  `--system` paths matching the repo's layout — that must be substituted before
  it can run.

  Seven things worth knowing before switching it on:

  - **A system whose records and code disagree about axis names will see
    `variant-rule-inert`, and should read the report rather than skip the rule.**
    That failure means the rule verified nothing, which is not the same as
    passing. `--skip unknown-variant-value` is the supported answer only for a
    system whose axes are genuinely conceptual.
  - **A component is checked once per tag, and a tag with no attributes is
    checked too.** `<Icons.Folder>` is a member of something the package
    exports, so it's left alone. A name that starts with a built component's
    name and continues with a capital letter is read as part of that component:
    `<CardTitle>` belongs to `Card`, and so would an invented `<CardGrid>`. That's
    the line, and the report lists every name it accepted on a `parts:` line so
    it stays visible. A commented-out tag isn't code. Against the throughline-ds
    site, this took the rule from 20 failures on correct code to 0.
  - **A run that scans nothing fails, and so does a component rule that saw no
    component.** Pointed at a directory with no matching source, the gate reports
    `nothing-scanned` rather than a clean pass. Given a `--package` specifier the
    app does not import under, the colour and dimension rules still have plenty
    to read, so it reports `component-rule-inert` instead: the component rules
    checked nothing. An app with no JSX (Vue, Svelte, Angular) skips both
    component rules. The report says how many files it walked, so a wrong
    `--root` (none) reads differently from a wrong `--package` (plenty).
  - **Hex and opaque `rgb()` colours are compared.** `rgba(163, 230, 34, 1)` and
    `#a3e622` are the same colour, so they match whichever one the token uses
    and whichever one the code uses. `hsl()` and anything with alpha below 1 are
    left alone rather than guessed at, and a literal with no matching token is
    never reported at all. Aliases resolve across every `--tokens` file, so a
    semantic token that points at a primitive in another file gets compared
    too, and the finding names both. A `colour:` line counts what was compared
    and what was skipped, split into unresolvable and non-hex. Against zygarden
    that's 90 compared and 22 `color-mix()` values skipped. Before, 39 were
    compared and nothing said so.
  - **The colour rule leaves three things alone, and never skips a colour for
    what it is.** Files inside the package that owns a `--tokens` file aren't
    scanned when that package sits beneath `--root`, so a token package walked
    from `libs/` or `packages/` doesn't fail for declaring its own primitives.
    The report names it on an `excluded:` line. Hex in a comment isn't code. Hex
    inside a `mask` or `-webkit-mask` declaration in CSS or SCSS isn't a colour,
    because only alpha matters there. A `#fff` on a toast still fails. Against
    two real apps, this took the rule from 70% wrong to 15% without losing a
    single true positive.
  - **A spacing, radius or type literal is only compared inside its own
    category.** `1rem` and `16px` count as the same value, because that's what
    the token build emits. `font-size: 16px` is checked against font-size tokens,
    never a 16px radius, and a token's category comes from its name (`space.4`,
    `radius.md`, `font.size.200`). The report prints how many tokens landed in
    each category, so a system whose names don't fit shows up as a zero. Numbers
    inside `calc()`, `clamp()` or a `var()` fallback are left alone, and so are
    `0` and `@font-face` descriptors. Tailwind step classes like `p-4` aren't
    read, only arbitrary values like `p-[16px]`.
  - **Angular templates are read, through their styling attributes only
    (#132).** `style`, `class`, `ngStyle`, `ngClass`, the SVG colour attributes
    (`fill`, `stroke`, `stop-color` and the rest) and their bindings, such as
    `[attr.fill]` and `[style.color]`. Dimensions are read only where a property
    name sits beside the value: `prop: value` in `style` or `ngStyle`, and a class
    like `p-[12px]`. Text content isn't read, so a brand guide
    that prints `#080d14` next to its swatch isn't flagged for the text. Neither
    are `data-*`, `href="#cafe"` or an HTML comment. On zygarden this found 64
    colour and 11 type literals the gate never saw before, and every one was
    real. 51 of them are brand green hard-coded into one SVG icon helper.

  Advisories — expressions the regex cannot read, props matching no declared
  axis, built components with no doc record — are printed on every run and never
  gate. The proportion of attributes that could not be read is in the headline,
  so the blind spot is visible rather than implied.

- **`scripts/lib/source-scan.mjs` — one source-tree walker for every gate that
  scans a consumer's repo.** `grep-color-usage.mjs` and `guard-token-removal.mjs`
  each carried a byte-identical copy of the excludes and the walk; both now read
  it from here, and it ships to consumer repos alongside `guard-token-removal.mjs`.

- **`scripts/validate-token-output.mjs` checks web output too (#37).** Until now
  a web adapter counted as verified when it built, and a build can exit `0` on
  broken CSS. Run through stock Style Dictionary 4.4.0, a real token source
  shipped `leading` ratios as `rem` (`1.1` → `1.1rem`, a 17.6px line height) and
  thirteen raw `{text.5xl.lineHeight}` references. A Figma-shaped source shipped
  `16` → `16rem`, and `[object Object]` for a composite with no shorthand
  transform. `--platform shadcn`, `tailwind` and `vanilla-css` now read CSS
  custom properties and fail on all four, plus a `var()` that names the wrong
  token and a `var()` to a variable nothing declares. `var()`, `calc()`,
  `color-mix()` and units never fail for being CSS.

  - **One run is one mode block.** `--block` picks it (`:root`, `.dark`,
    `@media (min-width: 768px) :root`). A file with several blocks and no
    `--block` exits `2` and lists them with their declaration counts, each
    shell-quoted so it pastes straight back: `'[data-theme="light"]'`.
  - **A build split across files passes every file** as another `--output`, so
    a `var()` in `_light.css` to a variable `_root.css` declares isn't dangling.
  - **shadcn and tailwind aliases don't count against the match rate.**
    `--background: var(--color-bg-canvas)` has no source token by design, so
    it's reported on its own line instead, and `--min-match 1` still passes
    correct output.

  `token-sync-layer` now runs the gate for web adapters the same way it does for
  native ones. A MUI theme is a JavaScript object with no custom properties, so
  `--platform mui` exits `2` and isn't checked yet (#127).

- **`scripts/verify-check.mjs` — a verification proof bundle, and three stop
  conditions recorded in it (#110).** Every stage already checked its own work,
  and every one of those checks was prose that evaporated when the run ended.
  Nothing on disk said what a stage checked, what it found, or why it was allowed
  to advance — so "run it twice, same structure" was the only durable claim the
  system made, and that proves idempotency, not quality.

  Each stage now leaves an entry at `design-system/proof/<stage>.json`: what
  changed, which checks ran, what each found, and one line saying why the stage
  advanced. `design-system.json` carries a fingerprint pointer to it under a new
  top-level `verification` key, so an entry edited by hand is caught the same way
  `docs:check` catches an edited doc surface. `schemaVersion` goes to `7` —
  additive, defaulting to `null`, no existing field changes. Installed as
  `verify:check` alongside the documentation scripts.

  **A stored result is a cache, not a claim.** A check recorded as `derived` is
  recomputed off disk on every run, and a stored result that disagrees with the
  recomputation fails as `proof-contradicted`. A check recorded as `attested` is
  an agent's live observation — the Figma read-back, a reviewer's verdict — and
  it is printed on every report but is never the reason a run passes. That is the
  same honesty `edit-unverified` already carries.

  Three rules fail, and each closes a gap nothing covered:

  - **`orphan-token`** — a semantic token nothing names: no other token aliases
    it, no scanned file mentions it, no doc record lists it in `tokensUsed`.
    Primitives are exempt, because a primitive is legitimately reached only
    through a semantic. Binding evidence is a permissive substring match, so
    every miss is an orphan reported as bound, never a correct system failed.
    A token is also bound by its path without the first segment, because code
    uses what the build emitted: a Tailwind preset turns `spacing.inset.lg` into
    `p-inset-lg`, and neither contains `spacing` (#137). Against throughline-ds,
    matching the full path alone failed 49 used tokens. Now it fails none and
    keeps all 12 real orphans. Against zygarden it keeps 56 of 61, and the five
    it misses are short names like `divider` that appear elsewhere.
  - **`state-incomplete`** — a component documented without its archetype's
    baseline interaction states. A Button with no `disabled` fails. A Card with
    no `hover` does not: only the unconditional baseline is asserted, and whether
    `loading` applies is a design judgment a gate cannot make.
  - **`name-drift`** — one component spelled more than one way across the
    manifest, its record and its code surface.

  **It runs nothing until a repo registers it**, the same caveat the adherence
  gate carries. The registration in `scripts/README.md` carries placeholder
  `--root` and `--tokens` paths that have to be substituted for the repo's real
  layout. Dropping `--tokens` rather than substituting it leaves `orphan-token`
  skipped on every run — the stop condition switched off by its own
  registration.

- **`color-contrast` — color contrast is a stop condition, not a warning (#45).**
  The README has promised a11y validation "when tokens and components are
  created" since before any of it existed, and nothing anywhere computed a ratio.
  Something does now, in both of the places that matter, and it fails the build.

  `verify:check` gains a fourth **derived** rule. It compares the eight semantic
  pairs the system's own role definitions already promise — `text/primary`,
  `text/secondary` and `text/link` over `bg/default`, `text/onEmphasis` over
  `bg/emphasis`, `text/inverse` over `bg/inverse`, and each status text over its
  own status background — against WCAG AA's 4.5:1 for normal text.

  **One `--tokens` file is one mode, and a pair has to clear in every one of
  them.** A system that passes in light and fails in dark fails. That is the whole
  claim, and it is why a multi-mode system registers one `--tokens` flag per mode
  file: a single-file registration checks one mode and says so on the report's new
  `contrast:` line. Every number on that line is a pair — compared, or skipped as
  unresolvable, as non-hex, or for a translucent background, which is a layout
  fact the token tier does not hold.

  **The same question is asked twice, on purpose.** `token-builder` computes the
  pairs in Figma before it checkpoints the semantic tier, and stops on a failing
  one — the cheapest place in the system to catch it, because the mode is being
  defined right then and nothing is built on it yet. That observation is recorded
  as the attested `contrast-baseline`, and `token-builder` becomes a proof stage
  of its own. The CLI re-derives the same ratio off the DTCG source, because
  arithmetic over values on disk is the most recomputable thing in the bundle.
  Neither substitutes for the other.

  **A contrast failure stops a token sync.** `token-sync-layer` runs the gate
  against the sources it just wrote, before it opens the PR, and says the fix is
  in Figma rather than in generated output. Other failures in that report are
  surfaced but do not stop the sync — the token sync owns the token tier. A user
  who explicitly accepts a failing pair in Figma has that acceptance recorded in
  the bundle, and the sync subtracts exactly that pair; any other failing pair,
  including one introduced later, still stops it.

  `text/disabled` is excluded. WCAG 1.4.3 exempts inactive components, and a
  disabled role is low-contrast on purpose, so gating it would fail correct
  systems — the one direction a failing rule must never err in.

  **Who will need `--skip color-contrast`.** The rule abstains rather than passing
  when it recognizes no role, and a run that compared nothing fails as
  `contrast-rule-inert`. So a system whose semantic roles are not spelled the way
  the table expects — a retrofit, or one predating `token-builder`'s role set —
  goes red on upgrade with nothing changed on its side. That flag is the answer,
  and it prints on the report's `skipped:` line instead of disappearing quietly.

  No schema bump: `verification` is unchanged at `schemaVersion` 7.

### Fixed

- **The source scanners skip a local Storybook build (#124).** Running
  `storybook build` leaves minified bundles in `packages/ui/storybook-static`.
  The directory is gitignored, so CI never sees it. A local run from `packages/`
  read every bundle anyway. On one real design system, the colour rule alone
  flagged 105 literals in Storybook's own code. The shared
  walker in `lib/source-scan.mjs` now skips `storybook-static` the way it already
  skips `dist` and `.next`. `grep-color-usage.mjs` and `guard-token-removal.mjs`
  share that walker, so they skip it too.

  The token-removal guard loses nothing. It reads only `.ts` and `.tsx`, and a
  Storybook build ships neither.
- **The Figma executor checks which file it is about to write to, not just that
  a bridge is up (#107).** Every write lands in whichever Figma file is active.
  With two files open, a green status check could still send a component build
  into the wrong one. Our own reference described the fix and the executor never
  followed it: it had no way to switch files and never looked at the file key.

  It now reads `figma.fileKey` from `design-system.json` and compares it with the
  active file before the first write, and again before it replaces an existing
  component. If they differ, it switches to the target and checks again. It stops
  with `BLOCKED` only when the manifest has no file key, or the target file does
  not have the Desktop Bridge plugin open.
- **Figma writes done without the executor get the same file check (#135).**
  The check above only ran when a skill dispatched the executor. On a host with
  no subagents, which covers the Cursor, Codex and generic adapters, the four
  Figma-building skills build inline, and that path had no file check. Two writes
  always run inline on every host: the status write-back to doc cards in
  `storybook-chromatic-builder`, and `document-component`'s Figma projection.
  Every one of those paths now runs the active-file preflight in
  `references/figma-scripting.md`, which now names the manifest's `figma.fileKey`
  as the target and says to stop when the file still doesn't match. A CI test
  fails when a skill or command that scripts Figma writes doesn't mention it.
- **Promoting a component to `stable` now reaches doc cards with the legacy
  header (#108).** Doc cards come in two header shapes. Current cards name their
  chip `Status` and its text `Status Label`. Older cards carry a `Status Pill`
  instead. The doc-card builder already handled both. The finalize write-back
  only looked for the current names, so on an older card the manifest and
  `.doc.json` said `stable` while the card in Figma still said `draft`, and
  nothing mentioned it.

  The write-back now finds the chip under either shape, the same way the builder
  does. When it can't find one, it leaves that card alone and tells you by name
  which cards still show the old status.
- **`references/sync-adapters.md` points to how native builds behave instead of
  retelling it (#86).** It had its own copy of what `sd-native.mjs` does, and that
  copy kept falling behind. Three claims in it were wrong on 0.19.0: every `em`
  dimension is dropped from native output (an `em` letter spacing reaches Compose
  since 0.16.0), the module is "roughly 80 lines" (it is nearly 950), and
  dual-node tokens are legal DTCG (the spec says they are an error). The same page
  also still said "322-token system" after 0.19.0 corrected it to 318.

  Now it names each problem and links to the section of
  `references/native-adapter-config.md` that covers it. That file is generated
  from the module, and CI fails when it goes stale, so there's one version to
  keep right.

## [0.19.0] — 2026-08-31

### Corrected

- **"322-token system" is wrong wherever it appears in 0.16.0, 0.17.0 and
  0.18.0.** The source those releases were measured against holds **318**
  `$value` entries across its 15 files, and **211** under the light+mobile mode
  pin every build in this project uses. 322 belonged to an earlier source
  directory that no longer exists, and the figure was carried forward without
  being recounted. Recorded here rather than edited into published release notes,
  which would erase the fact that it went stale unnoticed. Every measurement
  those entries describe — the symbol counts, the declaration counts, the
  byte-identical comparisons — was re-run against the real source and stands; only
  the denominator was wrong.

### Breaking

Two rules that used to pass now fail. In both cases the output they were
passing does not compile, so no working build breaks — but a green run can
go red on upgrade. Read these two before upgrading.

- **The dual-node hoist no longer carries a `$type` onto a hoisted group.** The
  carry exists to repair what the hoist costs a *token* child: the dual node was
  that child's closest `$type`-bearing ancestor as authored, and the hoist makes
  it a sibling. A **group** child was never in that position — DTCG 5.2.2
  inherits from the closest parent *group*, and a dual node is a token (6.1) — so
  nothing was taken away and there is nothing to repair. Carrying there invented
  a type for every token beneath that group.

  **This can turn a green build red**, and that is the intended direction. Where
  the invented type was usable, `text.sm.heights.line` emitted `20.00.dp` and now
  emits a bare `20px`, which does not compile. That follows the same rule a
  unitless dimension already follows: a value whose type the source never stated
  is declined rather than guessed at, and `no-bare-units` plus
  `unverifiable-dimension` name the exact symbol. The repair is to type the token
  in source, which DTCG 8.2.1 requires of a dimension anyway. Output against a
  real system is byte-identical — the shape needs a dual node with a group child,
  and Figma-derived dual nodes have token children only.
- **`tokens:validate-output` fails on two source paths that reduce to one symbol
  name.** `color.bg.canvas` and `colorBg.canvas` both normalize to
  `colorbgcanvas`, and the second silently overwrote the first — so the loser was
  never checked, and every emitted symbol on that key was compared against
  whichever path happened to sort last. Both directions measured: with only the
  winner's symbol in the output the run was **green with a token unverified**;
  with both symbols present it reported a **`unit-fidelity` failure naming a
  token that was correct**, which is worse, because a confident wrong diagnosis
  sends you to the wrong file.

  This gates rather than advises because it is not only a matching problem.
  Style Dictionary does not dedupe the two paths: the build emits
  `val colorBgCanvas` **twice**, and `kotlinc` rejects the file with "conflicting
  declarations". The source is ambiguous for native output and the generated file
  is broken. Rename either side in source.

  A build with no such collision is unaffected, which is every build we can
  measure — the real system this is validated against (318 source tokens, 211
  under the mode pin the build uses) has none, an assumption the original spec
  accepted on fixture evidence and that is now checked on every run.

### Added

- **`tokens:validate-output` reports a node carrying both a `$value` and child
  tokens.** That shape is invalid DTCG — §6.1 says an object cannot be both a
  token and a group, and §6.2 defines `$root` as the sanctioned way for a group
  to carry a base value alongside children — and nothing told you. **Advisory,
  never gating, and that is deliberate**: every Figma-derived source has dozens
  of them, so failing would make the gate useless on day one for exactly the
  people this tool targets. The build handles the shape and keeps handling it;
  the advisory exists so someone hand-authoring a source can learn that `$root`
  is the spelling the spec blesses. One note for the whole finding, listing the
  paths, rather than one per node.

### Fixed

- **The stock-transform audit reports a transform that is both run and
  declined.** A name in a platform's `transforms` list *and* in
  `DECLINED_STOCK_TRANSFORMS` is a contradiction the audit could not see, because
  either membership on its own suppressed the warning. The config would be saying
  "we run this" and "we deliberately do not" at once, and whichever half is wrong
  loses silently. Maintainer-facing; the shipped config contains no such name and
  a test now keeps it that way.
- **A `$extensions` namespace holding a primitive names the token instead of
  crashing.** A DTCG `$extensions` namespace key may hold any JSON value, so
  `$extensions: { "com.radicool.throughline": "text" }` is **conformant input**
  this tool did not handle — not malformed input. It died on the `in` operator
  with a bare `TypeError` naming no token, no path and no value, alone among this
  module's diagnostics. It now names the token and the offending value, and says
  what shape it expected. Three read sites shared the defect; the issue found
  two.
- **A token dropped for having no native form is now named, not just counted.**
  The report said "3 source token(s) had no matching emitted symbol" and stopped
  there. It now names them. On a real system those three turn out to be a
  gradient, a `max()` width and an unreferenced letter-spacing — none obvious
  from a number.
- **The output filter and the `no-foreign-syntax` rule read one list of CSS
  construct names.** `native-literal.mjs` said they were kept together "so the
  build and the gate cannot drift apart", and the gate held its own independent
  copy of the same alternation. Adding a fourth name would have taught the filter
  to keep a construct the gate had never been taught to name — the same
  unreachable-rule defect that was fixed once already. One list now, with the
  build's anchored form and the gate's unanchored form derived from it. The
  asymmetry is deliberate and now documented: a construct nested inside another
  function is dropped rather than kept, because nothing here can tell a rescuable
  outer function from `linear-gradient(...)`.
- **A value with foreign syntax no longer also reports `unverifiable-dimension`.**
  `no-foreign-syntax` already names the cause; "the token was never actually
  compared" beside it points at the symptom and reads as a second, unrelated
  defect.
- **The claim that `preprocess` is idempotent is now stated no wider than it
  holds.** Four comments asserted it without qualification, one of them
  load-bearing advice — that declaring the preprocessor at top level *as well as*
  through `nativePlatform` is harmless. Running it twice is still harmless in
  every shape measured, and it is the wiring our own usage snippet shows. The
  exception, now written down: where the hoist invents a name the second pass
  then classifies (`a.font` with a child `size` camel-joins to `a.fontSize`), the
  second pass stamps a token the first correctly declined. It changes no emitted
  output, because Style Dictionary types that child between the two passes
  anyway. A repair belongs with the hoist, which has no way to record the names
  it invents, and that is not paid for by a defect with no output consequence.
- **The hoist-collision error names the path you actually wrote.** The hoist
  recurses depth-first, so an outer frame already held names an inner frame had
  synthesised, and a nested dual node's collision reported `x.y.zW` — a path
  appearing nowhere in the source. It now reports `x.y.z.w`. The `onto` path was
  always genuine; only the path being complained about was invented.
- **An array-valued sibling is no longer called "a group" in that error.** An
  array carries no `$value`, so the group predicate claimed it. It is neither a
  token nor a group, and an array in that position is not valid DTCG — the
  message now says so instead of sending you to look for a group.
- **`unitless-dimension` now sees the hoist's `$type` carry.** A unitless,
  untyped child of a dimension-typed dual node was a `dimension` to the build and
  a nothing to the gate, so it emitted a bare `1.5` — a `Double` where Compose
  wants a `Dp` — and passed every rule clean. That is the silent case this rule
  most exists to catch. The gate still reads the **raw source**, which is the
  property that made this hard to fix: it models the carry rather than running
  against a preprocessed tree, so it continues to check emitted output against
  what the author actually wrote.
- **A unitless base token behind a typed alias is reported again.** Skipping any
  whole-value reference stopped the advisory double-firing, which is right when
  the base carries its own `$type`. Where it does not, the base never fired
  (untyped) and the alias was skipped (a reference), so a genuine unitless
  dimension was reported **nowhere**. The skip is now conditional on the referent
  being dimension-typed in its own right, and the advisory names the referent —
  the token whose `$type` or unit you actually have to change — rather than the
  alias, whose value is a reference with no unit to add.
- **A line height typed only by the hoist's `$type` carry now emits `sp`.** A
  dual node is a token, not a group, so DTCG gives an untyped child of one no
  type at all; the hoist stamps the dual node's type onto it as a repair for the
  relationship the hoist itself destroys. That repair ran *after* classification,
  which has to come first because the hoist consumes the leaf name classification
  matches on — so `text.sm.lineHeight` emitted `20.00.dp`. It compiled, it
  rendered at a fixed size that ignores the user's font-scale setting, and no
  rule reported it. The carry is now computed ahead of the hoist from the raw
  source, so classification reads the type the pipeline is going to apply rather
  than the type the tree happens to hold at that moment. The ordering is
  unchanged; only the visibility is. Output against a real system is
  byte-identical — every dual-node child there carries its own `$type`.
- **The "naming convention does not line up" diagnosis no longer fires when a
  collision is the real cause.** Excluded tokens can drop the match count to
  zero, and the old message confidently blamed the adapter. It now names the
  collisions instead.

## [0.18.0] — 2026-08-31

### Breaking

- **A `$type` declared on the group now reaches the text-role pipeline.** DTCG
  5.2.2 says a token's own `$type` wins, otherwise the nearest ancestor group's.
  Both stamping passes and the advisory that reports their gaps read the token's
  own literal `$type` instead, so a source that declares `$type` once per group —
  entirely legal DTCG — was invisible to all three at once. All three now resolve
  the type properly.

  **Whether this changes your build depends on how you wire the preprocessor,
  and most builds will not change.** Style Dictionary runs global preprocessors,
  then its own `typeDtcgDelegate` — which is 5.2.2, pushing each group's `$type`
  onto its descendants — then platform preprocessors. `nativePlatform` registers
  ours at platform level, downstream of that delegation, so **a build wired only
  through `nativePlatform` never had this defect and is byte-identical.** The
  build affected is the one that *also* declares `dtcg/resolve-dual-node` at top
  level, which is the wiring our own usage snippet shows: there the first pass
  runs before any delegation, and the group's `$type` is not yet visible.

  On that wiring, measured against a real system re-encoded so `$type` sits on
  the group — the same tokens said a second legal way, which a correct pipeline
  must emit identically: **it now does, byte for byte, and before this it did
  not.** Twelve Kotlin symbols move. Nine font sizes go from `dp` back to `sp`,
  so a use site like `Modifier.padding(Tokens.textBase)` stops compiling — the
  same breakage 0.17.0 described, now reaching sources 0.17.0 could not see.
  Three `em` letterSpacing symbols reappear that were being dropped from Compose
  output entirely, taking the file from 205 declarations to 208. Swift is
  unchanged, byte for byte. The per-token opt-out is unchanged: stamp
  `$extensions["com.radicool.throughline"].nativeUnit` to `"device"`.

  Not a total no-op even on the affected wiring, though it was reported as one:
  the member-name pass keeps working wherever the typographic members carry
  their own `$type`, so that build still emitted 39 `sp`. What was completely
  undone is the reference-graph inference — everything 0.17.0 added.

  A source that types every token node — which is what Figma-derived extracts
  emit — is byte-identical on either wiring.

## [0.17.0] — 2026-08-31

### Breaking

- **A scale primitive referenced only by typographic members now emits `sp`, not
  `dp`.** `text.base: "16px"` was a font size only to a human; its role is now
  taken from the reference graph. On Android the symbol's type changes from `Dp`
  to `TextUnit`, so a use site like `Modifier.padding(Tokens.textBase)` stops
  compiling — verified with `kotlinc`, which accepts that line against the old
  output and rejects it against the new one. That is the point: those symbols
  were always font sizes. **Nine Kotlin symbols changed on a real 322-token
  system**, and *which* nine depends on the mode set the build includes — the
  inference reads the reference graph of the files in that build, so a primitive
  referenced only from a desktop typography file is typographic in a desktop
  build and not in a mobile one, and the reverse holds too: on the same source,
  `text.lg` is referenced only from the mobile file and `text.6xl` only from the
  desktop one, a straight swap rather than one stray token, and the count of
  nine is identical on both pins even though the set is not. Swift is unchanged,
  byte for byte; the sp/dp distinction is Compose-only. To decline the
  inference for a specific token, stamp
  `$extensions["com.radicool.throughline"].nativeUnit` to `"device"` (or any
  value other than `"text"`) on it in source.

### Fixed

- **An `em` letter-spacing primitive reaches Compose instead of being dropped.**
  #64 made `em` emit as a real `.em` TextUnit but only where the role was
  stamped, which reached the `typography.textStyle.*` members and not the
  primitives they reference. The graph now reaches those too — three new Kotlin
  declarations, and Android unmatched source tokens fall from 6 to 3 on the same
  system.

### Added

- **`tokens:validate-output` names the primitives the graph could not reach.**
  A dimension nothing references has no structural signal, so no role is
  inferred — `unreferenced-text-sibling` names it and points at the
  `$extensions` stamp that settles it. `ambiguous-text-role` names a token
  referenced by both a typographic and a non-typographic member, which is
  declined rather than guessed. Both are advisories: reported, never gating.

## [0.16.0] — 2026-08-27

### Breaking

Regenerated token files change shape in ways that can stop a consumer build.
Read this before upgrading; the full technical detail for each is below.

- **A unitless `dimension` no longer emits a unit.** `leading.normal: "1.5"`
  emitted `1.50.dp` / `CGFloat(1.50)` and now emits bare `1.5`. In Kotlin the
  symbol's type changes from `Dp` to `Double`, so a use site like
  `Modifier.padding(Tokens.leadingNormal)` stops compiling. *These values were
  always ratios* — a line height is not a length — so use them where a ratio
  belongs, and if a token really is a measurement, add the unit in source.
- **A `dimension` whose unit was omitted by mistake now fails to compile.**
  `spacing.gutter: "16"` emitted `16.00.dp`, correct only because px and dp map
  1:1 by convention, and now emits bare `16`. Add the unit (`"16px"`), or type
  the token `number` if it is genuinely a ratio.
- **A unitless value authored in leading-dot form (`".5"`) emits `.5`, which
  Swift rejects.** `tokens:validate-output` now fails the build on it instead of
  vouching for it. Write `"0.5"`.
- **`hoistDualNodes` throws on a name collision** where it previously discarded
  one of the two tokens silently, so a build that succeeded may now stop. That
  is the point — it names a token the build was already losing. Rename either
  colliding path.
- **`no-foreign-syntax` now fails an unrescued `calc()`, `var()` or
  `color-mix()`** that the output filter used to remove before the gate could
  see it. Resolve the value in source, or open an issue for a rescue.
- **Android font sizes and line heights now emit `sp` rather than `dp`.** No
  build breaks, but text renders at a different size for anyone who has changed
  their system font-size setting — which is the accessibility behaviour that was
  missing. 39 declarations changed on a real 322-token system. Re-check any
  layout that assumed fixed text metrics.
- **The `nativeUnit` override no longer applies to a unitless value.** A source
  stamping `nativeUnit: "text"` on a unitless token got `1.50.sp` and now gets
  the bare value, narrowing the "a source that states the role itself wins"
  contract introduced in 0.15.0.

### Added
- **Style Dictionary's stock transform groups are now accounted for rather than
  transcribed.** `PLATFORMS` claimed to mirror the stock lists, but nothing
  checked it and the four rem-assuming transforms it declines existed only as
  an absence from an array — indistinguishable from an oversight. Each platform
  now records the stock group it mirrors, the exclusions are a declared list
  with reasons, and `auditStockGroups` reports at registration any transform in
  the live stock group that is neither run nor declined. It warns via
  `console.warn` and never throws, and never changes an exit code: a new stock
  transform is usually harmless, while the fatal direction — a transform we run
  being removed — already makes Style Dictionary throw on an unknown name. The
  check runs in your build because ThroughLine declares no dependency on Style
  Dictionary, so that is the only place the installed version is knowable.
  Verified silent against Style Dictionary 4.4.0 and 5.5.2, whose `ios-swift`
  and `compose` groups are byte-identical.

### Fixed
- **An `em` letter spacing now reaches Compose instead of being dropped.**
  All 13 `typography.textStyle.*.letterSpacing` tokens on a real source resolve
  to `em`, and `nativeFilter` removed them from both platforms — they were the
  bulk of the 19 source tokens `tokens:validate-output` reported as having no
  emitted symbol. Compose has a real `.em` `TextUnit`, so unlike `%` this is a
  filter gap rather than a value with no native form. The classifier's unit gate
  now admits `em` alongside `px` and `rem`, so the role is stamped;
  `size/unit-aware/compose-em` emits it; and `nativeFilter` keeps it only where
  the platform is Compose *and* the token carries the text role, so an `em`
  *spacing* still drops. Emitted parenthesised — `(-0.03).em` — because
  `-0.03.em` parses as `-(0.03.em)`, which `kotlinc` 2.4.10 rejects with
  "unresolved reference 'unaryMinus'"; the parenthesised form compiles either
  way, and a tight letter spacing is negative, so this is the common case rather
  than an edge one. **iOS is excluded deliberately, not pending:** letter spacing
  there is an `NSAttributedString` kern in points, which needs the font size a
  token does not carry, so no constant Swift could emit would be right at every
  font size. Measured: Kotlin goes from 195 to 208 declarations and compiles to
  bytecode; Swift output is byte-identical. The four
  `typography.letterSpacing.{tight,normal,wide,widest}` primitives still do not
  emit — their leaf names state no role, the same documented limit as a bare
  scale primitive — leaving Android with 6 unmatched source tokens, of which a
  `linear-gradient()` and a `100%` have no native form at all.
- **The native literal grammar no longer vouches for output that does not
  compile.** `invalid-literal` accepted `.5` and `0100`, so
  `tokens:validate-output` exited 0 on values neither platform can build. The
  two platforms disagree in opposite directions, measured rather than assumed:
  `swiftc -parse` rejects `.5` ("it must be written '0.5'") but compiles `0100`,
  while Kotlin's lexical grammar makes `0100` unparseable — `IntegerLiteral`
  requires a non-zero leading digit — and permits `.5`. A single shared rule
  would therefore over-reject on one platform or under-reject on the other, so
  the number rule is now per-platform, alongside the suffixes, units and escapes
  already held per platform. Hex stays: it compiles on both. This changes the
  gate only; `hasNativeForm` never drops a plain scalar for failing the literal
  check, so no token is newly filtered out of output. Both platforms are
  compile-measured, and the emitted output for this project's 322-token
  reference source now compiles on both: `Tokens.kt` builds to bytecode against
  Compose stubs, and `Tokens.swift` parses clean across all 195 declarations.
- **Compose font sizes and line heights emit as `sp` rather than `dp`.**
  `size/unit-aware/compose-sp` gated on `$type === "fontSize"`, which DTCG
  does not define — it types font sizes as `dimension` — so on a
  spec-compliant source the branch never fired and every dimension emitted as
  `dp`. Measured on a real 322-token source: zero `.sp` in the Kotlin output.
  The role now comes from the member names DTCG §9.8 fixes for the typography
  composite: a token whose own `$type` is `dimension`, named `fontSize`,
  `letterSpacing` or `lineHeight`, and whose resolved value carries a `px` or
  `rem` unit, is stamped
  `$extensions["com.radicool.throughline"].nativeUnit = "text"` during
  preprocessing, and the Compose transforms partition on that stamp. Style
  Dictionary's own `$type: "fontSize"` convention still works, so the change
  is additive. A source can set the extension itself to override the rule, or
  set it to `"device"` to opt a token out. The `$type` check reads the token's
  own key, so a dual-node child that carries no `$type` of its own — and would
  inherit `dimension` from its parent during hoisting — is not stamped and
  still emits `dp`. Two limits remain and are documented: a bare scale
  primitive (`text.base`) carries no role and stays
  `dp`, and an `em` letterSpacing is still filtered out of native output.
- **`preprocess` throws on a dual-node hoist collision instead of silently
  discarding a token.** `hoistDualNodes` renames a dual node's child to a
  camel-joined sibling (`text.sm.lineHeight` becomes `text.smLineHeight`).
  When that name is already taken — by an authored sibling, or by another
  dual node's child hoisted earlier in the same pass — `preprocess` now
  throws, naming both colliding paths, instead of silently overwriting one
  and dropping the other. A build that previously succeeded may now throw
  here; in almost every case that is the point rather than a regression — it
  surfaces a token your build was already losing without telling you. The one
  exception: when the two colliding nodes are deeply identical, the overwrite
  was lossless, and such a build now throws having lost nothing. Renaming
  either path resolves it.
- **A hoisted dual-node child now inherits the dual node's `$type`** when it
  has none of its own — the dual node is the child's closest `$type`-bearing
  ancestor as authored, and that ancestry is lost once the hoist makes the
  child a sibling instead. A child whose authored value was a whole-value
  reference is excluded and keeps its referent's resolved type per DTCG
  5.2.2. Two consequences are knowingly accepted and a third was not, and none
  is subtle enough to leave implicit:
  - An untyped `fontSize` child under a `dimension`-typed parent now emits
    through the `dimension` transform — `.dp` on Android rather than `.sp`,
    which **defeats the user's font-scale accessibility setting**. It
    previously emitted a bare literal that `tokens:validate-output` caught
    loudly; that gate no longer fires on it.
  - An untyped unitless child now emits as a `dimension` — a ratio. It emitted
    in density-independent pixels until the unitless-dimension fix below made
    it emit bare instead. Also previously caught loudly.
  - Where an enclosing *group* carries a `$type` that correctly describes the
    child, the dual node's type shadowed it, so a token that resolved
    correctly before resolved wrongly. **Fixed below**; it is listed here
    because the two above are accepted and this one was not.

  The two accepted consequences are covered by tests. This does not make
  native output compile-verified or validate DTCG conformance on its own.
- **An enclosing group's `$type` is no longer shadowed by a dual node's.**
  The hoist carries a dual node's `$type` onto an untyped child to replace the
  ancestry the hoist costs it. Where an enclosing *group* already supplies a
  type, nothing was lost — DTCG §5.2.2 inherits from the closest parent
  *group*, and §6.1 makes a node carrying a `$value` a token — so the carry
  shadowed a type that was already correct. It is now suppressed there, so the
  hoist never *changes* a type DTCG inheritance already determines — including
  where that type suits the child badly. Where inheritance determines none,
  the carry still supplies the dual node's, which is a repair rather than a
  reading of the source. Measured through Compose, the shape emitted
  `val textSmLineHeight = 20px` (does not compile, and
  `tokens:validate-output` caught it) for a `px` child, and
  `val textSmLineHeight = 1.5` — a `Double` where a `Dp` belongs, compiling
  and passing the gate clean — for a unitless one. The `px` child now emits
  `.dp`; the unitless one now emits bare instead, per the unitless-dimension
  fix below. Output against a real 322-token source is byte-identical: the
  shape requires a dual node typed differently from both its enclosing group
  and its own child.
- **`no-foreign-syntax` reconciled with the native output filter.** An
  unrescued `calc(...)`, `var(...)`, or `color-mix(...)` variant was
  previously dropped from native output by `sd-native.mjs`'s filter before
  `tokens:validate-output` ever saw it, so the gate exited `0` on a value it
  exists to catch. The filter now keeps those named CSS constructs — they are
  unimplemented rescues, not values with no native form — so
  `no-foreign-syntax` now correctly fails a build that emits a bare,
  unrescued `calc(...)`/`var(...)`/`color-mix(...)`, where it previously
  passed. Conversely, `no-foreign-syntax` no longer fails a well-formed,
  quoted `$type: string` value whose *text* happens to contain `calc(` or
  `var(` (e.g. `"width: calc(100% - 2rem)"`) — a value the grammar accepts as
  a literal is not foreign syntax, whatever text it contains, and this
  previously false-failed a build that compiles.
- **A unitless value no longer emits with an invented unit.** `leading.normal:
  "1.5"` typed `dimension` emitted `1.50.dp` on Compose and `CGFloat(1.50)` on
  Swift — the magnitude faithful, the unit meaningless. DTCG §8.2.1 requires a
  dimension to carry a unit and §8.7's `number` is the type for a ratio, so this
  is malformed input rather than a shape to interpret. No size transform now
  claims a unitless value; it emits bare, which is byte-for-byte what a
  correctly typed `number` already produced on both platforms, so correcting a
  source's `$type` changes no output. `tokens:validate-output` reports it as a
  `unitless-dimension` advisory, which does not gate.

### Changed
- **A dimension whose unit was omitted by mistake now fails loudly instead of
  working by accident.** `spacing.gutter: "16"` meant as `16px` previously
  emitted `16.00.dp`, correct only because px and dp map 1:1 by convention. It
  now emits bare `16`, which does not compile at a Compose `Dp` use site and
  infers `Int` in Swift, where it will not convert at a `CGFloat` use site. A
  unitless `0` is affected identically — DTCG §8.2.1 requires the unit "even if
  `$value.value` is `0`". Add the unit, or type the token `number` if it really
  is a ratio.
- **The `nativeUnit` override no longer applies to a unitless value.** It
  chooses between `dp` and `sp` for a value that has a unit; it does not
  manufacture one. A source that stamped `nativeUnit: "text"` onto a unitless
  token previously got `1.50.sp` — which compiles and renders 1.5sp text — and
  now gets the bare value. This narrows the "a source that states the role
  itself wins" contract introduced in 0.15.0.
- **A unitless dimension authored in leading-dot form (`".5"`) now emits a
  bare `.5`, which Swift rejects.** Previously it emitted `0.50.dp` and
  compiled. `tokens:validate-output` now catches it — see the literal-grammar
  fix under Fixed. Kotlin's grammar does permit `.5`, so the gate fails the
  Swift build and passes the Kotlin one.

## [0.15.0] — 2026-08-12

### Added
- **Doc-writing standard and lint.** `references/doc-writing-standard.md` sets
  the plain reference register for all doc-record prose — per-block rules for
  `description`, `whenToUse`/`whenNotToUse`, `variants`/`states`,
  `dos`/`donts`, and `accessibility.notes`, plus the banned machinery
  vocabulary (tokens, variables, bindings, fingerprints, provenance, projections,
  surfaces). `scripts/docs-lint.mjs` checks the mechanically reliable subset
  of the standard — warnings only, always exits 0 on a parseable record — and
  installs as `docs:lint` alongside `docs:digest`/`docs:check`. The
  `component-doc-archetypes.md` seed content was brought into compliance with
  the standard. The `component-builder` authoring pipeline and
  `/document-component` now run the lint after the record is written and
  before the user-approval gate, fixing what it can and carrying any
  `imported`/`user`-provenance warning as a proposed before/after rewrite into
  the single record-approval gate; a block the user clears there is stamped
  `imported+user` so a later run neither re-asks about it nor rewrites it.

- **Deterministic doc-card builder (layout phase).** The doc card's `Usage` band
  is now rendered by a canonical, generated `figma_execute` snippet
  (`references/doc-card-builder.md`) built from a pure, unit-tested layout
  planner (`scripts/lib/doc-card-plan.mjs`) — a column-unit grid (three
  wrapping rows, four closed block types) whose width grows with the variant
  matrix instead of stretching text. Cards stamp a `renderer` version into the
  manifest; `docs:check` reports old-layout cards as the informational
  `layout-upgrade-available`, never as drift. CI gates the generated snippet
  with `build-doc-card-builder.mjs --check`.

### Changed
- **Provenance protection is now tier-based.** Every `provenance` value on a
  doc-record block is assigned to exactly one of two tiers: generated
  (`ai-inferred`, `framework`, `best-practice`, `w3c-apg`) is re-inferred on
  regeneration; human input (`user`) and pre-existing external content
  (`imported`) are protected from being silently overwritten. On a
  `+`-joined combination, protection wins — `best-practice+user` is
  protected. A protected block can still be rewritten when the user approves
  the rewrite at the record-approval gate, and the result is stamped
  `imported+user`, staying protected from then on.

### Fixed
- **Doc-card post-dogfood fixes.** Column count is now decided by content
  alone — `cardColumns` takes no specimen input at all, so a wide specimen
  with sparse Usage content no longer mints dead columns, and the render can
  no longer feed its own next run a measurement it moved;
  `DOC_CARD_RENDERER_VERSION` bumps to `'4'` and old-layout cards re-flag
  `layout-upgrade-available`. The builder now refuses to render a card that
  already carries a foreign `Usage — *` band (documents more than one
  component) instead of silently accumulating one. The `Usage` frame sets
  `clipsContent = false`. The specimen lookup is the card's `COMPONENT_SET`
  only — the never-executed named-`"Specimen"`-band path is removed.
  `/document-component`'s drift-reconcile step now checks that the repo's
  copied doc scripts are current before trusting `docs:check`, and offers to
  refresh them from the plugin when they've fallen behind.
- **Doc-card header now accepts both documented header shapes.** The header
  guard previously required legacy nodes (`Status Pill`, and a "Last updated"
  label/value frame) and rejected a card built exactly to the written
  standard (`Status`/`Status Label`, a `Last Updated` text node) — throwing
  after the `Usage` band had already been rebuilt, with an error that pointed
  at the description rather than the real mismatch. The guard now accepts
  either shape, runs before any mutation so a shape mismatch leaves the card
  untouched, and names which anchor (status, description, or date) it
  couldn't find. The header date now has a single source, the doc record's
  `updatedAt` field — the status-promotion write-back no longer hand-stamps a
  second date onto a guessed node; it refreshes the record and re-renders the
  card instead.

## [0.14.0] - 2026-07-14

### Added
- **Component documentation layer ("ThroughLine Docs").** Every component gets a
  structured, AI-first canonical doc record (`design-system/docs/components/<Name>.doc.json`)
  authored from four sources (ingest existing → infer from the built artifact →
  enrich from a best-practice archetype knowledge base → specialize to the target
  framework → user interview, with per-block `provenance`). It is projected to the
  Figma component `description` field, the enriched doc card, Storybook
  autodocs/MDX + JSDoc, and an AI digest (`index.json` + `llms.txt`). A `docs:check`
  gate fingerprints every surface and reports drift for per-item reviewable
  reconciliation — including a failing `missing-surface` class when a rendered
  code surface is deleted (distinct from an unreadable Figma surface). New
  `docs:digest`/`docs:check` scripts, `component-doc-schema.md`
  + `component-doc-archetypes.md` references, a `/document-component` command, and
  manifest schemaVersion 5 (`components.meta[name].doc`, `audit.docSurface`, `docs`
  retrofit phase). Covers greenfield and brownfield (adopt-first, never clobbers
  existing docs).

## [0.13.0] - 2026-07-05

### Added
- **Subagent-driven model-tier routing — "plan deep, build cheap."** Skills now
  split work by cognition: an `architect` plans a stage on the strongest tier and
  emits a transcription-grade spec in stable identifiers, cheap executors carry it
  out, and a `reviewer` gates the result. A new `references/agent-routing.md`
  defines a portable `fast < balanced < deep` tier ladder (recommended mapping
  Haiku → Sonnet → Opus) with an installer-overridable resolution table — **no
  concrete model name is hardcoded anywhere**, so the routing travels to any
  install, and a missing tier collapses to the nearest lower one. Four
  Claude-native role agents (`architect`, `figma-executor`, `code-executor`,
  `reviewer`), each `model: inherit`.
- **Bridge-locked, verify-then-replace Figma authoring.** `figma-executor`
  resolves names → nodeIds at run time, builds into a named `WIP:` frame, and
  finalizes only after a **programmatic read-back** (`COMPONENT_SET`/variable
  existence + count + bound-variable spot-check — a screenshot is not proof). The
  entire Figma surface is concurrency-1 through the single Console bridge.
- **CI guards for the routing model.** `ci/validate-skills.mjs` now asserts every
  `agents/*.md` frontmatter is `model: inherit` (fails on a hardcoded model name)
  and that `agent-routing.md` names all three tiers.

### Changed
- **Routing rolled across every subagent-driven skill.** `token-sync-layer`
  (per-adapter → `code-executor` fast + `reviewer`), `component-builder` and
  `icon-system-builder` (Figma authoring → sequential `architect` →
  `figma-executor`), `storybook-chromatic-builder` (per-component story-gen →
  `code-executor` fast + `reviewer`), and `token-builder` / `token-sheet-builder`
  (reframed from "no subagents" to sequential architect → figma-executor).
  `component-pipeline` keeps its human gates *between* stages while subagents run
  continuously *within* one. On hosts without subagent dispatch, every site
  degrades cleanly to inline single-model execution.
- **Figma preflight now asserts active-file identity.** Because `figma_execute`
  targets whichever file is active in Figma Desktop, a connected bridge is not
  enough — `references/figma-scripting.md` now requires confirming the active
  `fileKey` matches the target (and re-confirming after any step that could switch
  it) before writing.

## [0.12.1] - 2026-07-03

### Fixed
- **`npx @radicool/throughline@0.12.0 init` silently did nothing.** npm invokes the bin
  through a `node_modules/.bin` symlink, which defeated the CLI's
  direct-invocation guard (`pathToFileURL(process.argv[1])` never matched the
  real module path), so the installer exited 0 without installing. The guard
  now realpath-resolves `argv[1]` first, with a symlink-invocation regression
  test.

## [0.12.0] - 2026-07-03

### Added
- **Published to npm as [`@radicool/throughline`](https://www.npmjs.com/package/@radicool/throughline).**
  The multi-agent installer is now installable everywhere: `npx @radicool/throughline@0.12.0 init`.
  (The unscoped `throughline` npm name belongs to an unrelated package.)
- **Tag-driven release automation.** Pushing a `vX.Y.Z` tag now runs the full CI
  validation, publishes to npm with provenance via trusted publishing, and creates
  a GitHub Release with notes extracted from this changelog
  (`.github/workflows/release.yml` + `ci/extract-changelog.mjs`).

### Changed
- **Install command for Cursor/Codex/AGENTS.md targets is now `npx @radicool/throughline@0.12.0 init`**
  (previously documented under the unscoped `throughline` name, which was never published).
- README version badge now reads live from the npm registry.

## [0.11.0] - 2026-07-02

### Added
- **Library-derived focus states.** Focus is now built to match `project.uiFramework`'s
  real `:focus-visible` idiom (shadcn/default `0 0 0 3px` spread-shadow ring, `vanilla-css`
  outline stroke, MUI per-component, ios-swift skip, tier-2 researched) instead of one
  house-style stroke — see the per-library recipe in `figma-component-standards.md`
  "State handling". The ring's *mechanism* is chosen by control fill: a drop-shadow effect
  for filled controls, an absolutely-positioned ring **child** for transparent ones
  (a Figma drop-shadow only casts from opaque pixels).
- **Tabler and Phosphor promoted to first-class icon libraries** in `icon-system-builder`,
  built by the same official-SVG-fetch mechanism as Lucide; `icons.library` enum extended
  (`manifest-schema.md`).

### Changed
- **Focus rings no longer use a padded wrapper or a house-style offset stroke by default.**
  Wrapping the control to make room for the ring is now forbidden (it inflated component
  bounds); `offset/focus` is used only by the outline-style (`vanilla-css`) recipe.
- **Large variant matrices use deterministic grid coordinates**, not `minWidth`/fixed
  widths (which leak to instances) or `layoutMode="GRID"` (unreliable through the bridge);
  the auto-layout audit item exempts coordinate-laid component sets.
- **Self-publish detection reframed** (`figma-publishing.md`): neither REST nor bridge
  reads can confirm a file's own publish, so the flow trusts the user's confirmation and
  treats an `INSTANCE_SWAP` key rejection as the authoritative "not published" signal.

### Fixed
- **Figma scripting gotchas documented** in `references/figma-scripting.md`:
  `setBoundVariableForEffect` silently resets `spread`/`radius`/`offset` (re-assert after
  binding); drop-shadows cast only from opaque pixels; text style must be applied before
  `.characters` (Inter font-load order); `resize()` axis mapping is inverted on VERTICAL
  frames; `refreshCache: true` is required on read-after-write; seed bound paints with a
  sensible placeholder and read the bind back; `figma_execute` is capped ~30s regardless
  of the `timeout` arg, so large builds must be chunked.
- **Doc-card component area must contrast every variant fill** (a shared surface token hid
  same-fill variants); container/component-set fills get a bind read-back in the audit.
- **Architectural rebuilds of a published/consumed component set** now warn that
  delete-and-recreate detaches downstream instances, requiring re-instancing.

## [0.10.0] - 2026-06-28

### Added
- **Brownfield retrofit foundation (Plan 1 of 3).** Groundwork for retrofitting a
  design system onto a mature codebase *and* an already-populated Figma file,
  drawn from a production Next.js retrofit case study. Design spec and plan live
  under `docs/superpowers/`.
- **`references/brownfield-retrofit.md`** — canonical reference for the
  retrofit read-discipline principle, the 7 "DON'T" guardrails, the safe retrofit
  sequence, and the verification triad.
- **Manifest schemaVersion 4** — adds three new sections (`audit`,
  `tokenCrosswalk`, `retrofit`) consumed by the forthcoming brownfield skills, a
  `"retrofit"` value for `tokens.intakeMode`, and clarified publish-state field
  docs (`figma.libraryPublished` default `false` now means *unverified*, not
  "definitely not published"). Additive only; existing manifests migrate forward.
- **`scripts/` directory** — the plugin's first executable code: canonical,
  zero-dependency Node (ESM) scripts for brownfield retrofits, tested with
  `node --test`.
  - `validate-crosswalk.mjs` — the `tokens:validate` CI gate (resolved value ==
    new value, N/N).
  - `build-reverse-index.mjs` — code symbol → new token map for semi-automated
    SCSS/Tailwind swaps.
  - `guard-token-removal.mjs` — repo-wide zero-reference grep that blocks cleanup
    while any reference to an about-to-be-deleted symbol remains.
  - `lib/crosswalk.mjs` — shared loader + structural validation.
- **`crosswalk.json` schema** — finalized contract: `references/crosswalk-schema.md`
  (prose) + `scripts/crosswalk.schema.json` (JSON Schema).
- **`token-crosswalk-builder` skill** — builds the new-token ↔ old-Figma ↔ old-code
  crosswalk, installs the vetted scripts into `packages/tokens/`, wires
  `tokens:validate`, and owns the `tokenCrosswalk` manifest section.
- **Brownfield retrofit skills (Plan 3 of 3).** Completes the brownfield path end to end.
  - **`design-system-audit` skill** — the brownfield front door: sizes the code-side
    color surface (via the new color-usage grep), inventories the Figma file with verified
    per-class reads, computes `percentSemantic`, and owns the `audit` manifest section
    (sets `tokens.intakeMode: "retrofit"`).
  - **`retrofit-planner` skill** — the orchestrator: sequences the safe 7-phase retrofit
    (audit → refine → rebind → sync → baseline → code → cleanup) with a human gate per
    phase, offers a decision journal default-on, and owns the `retrofit` manifest section.
  - **`scripts/grep-color-usage.mjs`** — the repo-shaped color-usage grep scaffold
    (ships default patterns, logs assumed-vs-detected coverage).
- **Brownfield branches in existing skills.** `figma-environment-setup` gains brownfield
  detection + routing to the audit, retrofit resume, and a pre-mutation rollback baseline;
  `token-builder` gains refine-in-place (rename preserving IDs, binding-survival audit);
  `token-sync-layer` gains the brownfield transforms (channel alpha, float32 rounding at
  the export boundary, `/opacity`→`color-mix`); `storybook-chromatic-builder` gains
  baseline-before-retrofit + the verification triad. The binding-survival audit snippet is
  added to `references/figma-scripting.md`.
- **`/design-system-status` + `/start`** now surface the `audit`, `tokenCrosswalk`, and
  `retrofit` state and route brownfield/in-progress systems to the right next step.
- **Plugin CI (first GitHub Actions workflow).** `.github/workflows/ci.yml` runs
  on every pull request and on pushes to `main`: the full `node --test` suite
  plus two zero-dependency structural validators in `ci/` — `validate-plugin.mjs`
  (plugin.json / marketplace.json: valid JSON, required fields, semver, name
  match) and `validate-skills.mjs` (every SKILL.md `name` matches its directory
  and has a ≤1024-char description; every command has a description; the
  manifest-doc example JSON parses with an integer `schemaVersion`). Closes the
  "no plugin CI" carry-forward from the brownfield retrofit effort.

### Fixed
- **Read discipline: never report "empty" without a verified read (bugs B1/B2).**
  `figma-environment-setup`'s Step 6 liveness check now proves *connectivity only*
  and never reports an inventory ("0 variables" / "no text styles") off a cheap or
  early read that can be falsely empty before pages load. `references/figma-scripting.md`
  gains a read-discipline section directing per-class reads
  (`figma_get_variables` / `figma_get_text_styles` / `figma_get_styles`) after
  `loadAllPagesAsync`. *(Behavioral fixes in the consuming brownfield skills land
  in later plans.)*
- **Bridge-instance preflight no longer hard-blocks on phantom/stale ports (bug
  B4).** `references/figma-scripting.md` now distinguishes *live* from *stale*
  Desktop Bridge instances, blocks only on two or more confirmed-live instances,
  and gives actionable remediation instead of a bare "close the other instance."
- **Publish-state detection is now behavioral, not assumed (bug B3).** `component-builder`
  and `references/figma-publishing.md` treat a default/`false` `figma.libraryPublished` as
  *unverified*: they detect first (`figma_get_library_components` /
  `figma_get_library_variables`), ask once only if inconclusive, persist the answer, and
  frame the unpublished path as a graceful choice. No new manifest field.

## [0.9.0] - 2026-06-10

### Added
- **`/throughline:start` command — the deterministic entry point.** A slash
  command that routes straight into `figma-environment-setup`, bypassing
  natural-language skill competition. The README now leads with it. This fixes
  cases where another installed plugin (e.g. superpowers' `brainstorming`) would
  intercept "let's build my design system"–style phrases and run ahead of
  environment setup.

### Changed
- **Lucide icons now fetched directly from the official source repo
  (`icon-system-builder`).** The skill previously defaulted to duplicating a
  community Figma file — "cheapest" in Claude tokens but it pushed manual work
  onto the user (find file, duplicate, copy components). For Lucide, which
  publishes every icon as a uniform 24px SVG at a deterministic repo path, the new
  default is to batch-fetch the curated subset from
  `raw.githubusercontent.com/lucide-icons/lucide/<tag>/icons/<name>.svg` and
  componentize via `figma.createNodeFromSvg` in one scripted pass — fully
  automated, official source-of-truth, deterministic naming, and a 404 doubles as
  the name-validation check. Community file / importer plugin are now fallbacks.
  Material (variant axes, no clean per-icon file) and custom SVGs are unchanged.

### Fixed
- **Cover page no longer built before tokens/styles exist (`figma-environment-setup`,
  `token-sheet-builder`, `manifest-schema.md`).** Setup used to build the branded
  Cover page during environment setup — before any tokens or styles existed — so
  it could never be on-brand. Setup now does a throwaway write test only; the
  real, fully token-bound Cover page is built by `token-sheet-builder` alongside
  the Foundations page, where it can consume the system and survive mode switches.
  `figma.coverPageBuilt` is now owned by `token-sheet-builder`.
- **Elevations are now dark-mode-aware (`token-builder`).** Elevation effect
  styles baked in a literal shadow color, so toggling Light/Dark never recolored
  shadows. Shadow color now lives in mode-aware `shadow/*` semantic color
  variables, and the effect styles **bind** their shadow color to those variables
  (only the offset/blur/spread composition stays in the style). Toggling modes now
  recolors every elevation automatically.

## [0.8.0] - 2026-06-10

### Added
- **Header/component division on doc cards (`component-builder`,
  `figma-component-standards.md`).** Every component doc card must now segment its
  header from the component area with a division element — a `Border/Semantic`-bound
  divider line or a header container on a distinct surface fill. Enforced by a new
  post-build audit gate.
- **Two roadmap items (README).** Built-in accessibility checks at token/component
  creation time, and one Figma token library syncing to multiple platforms (React,
  Android, iOS) with a per-platform-flexible component lifecycle.

### Changed
- **Component organization is now a fixed law (`figma-component-standards.md`,
  `component-builder`).** Variants are always rows, states are always columns; each
  size variation is its own variant row (never a state or a column); and every
  component must include its full relevant state set (default/hover/focus/active/
  disabled plus applicable loading/selected/success/error) rather than trimming to
  `default`. Added a per-component state checklist and two post-build audit gates.
- **Semantic colors grouped by category in the Foundations sheet
  (`token-sheet-builder`).** Semantic colors are now organized by role family
  (surface, text, border, alert/feedback, action…), mirroring how primitive ramps
  are organized — never a single flat list.

## [0.7.0] - 2026-06-08

Hardening pass from real build-session testing (token → foundations → icons →
components → Storybook on a pnpm + Turborepo + Next.js 16 + Tailwind v4 monorepo).

### Added
- **New `references/figma-scripting.md` — one home for every `figma_execute`
  gotcha.** A shared reference, wired into `token-builder`, `component-builder`,
  `icon-system-builder`, `token-sheet-builder`, and the status write-back routine.
  Covers: the single-bridge-instance preflight (concurrent writes corrupt the
  file), the `dynamic-page` async APIs (reads, setters, and `getNodeByIdAsync`),
  the `resize()` axis-lock trap, the explicit-`timeout` rule for batch writes
  (`node_count * 3000`), and why large `layoutWrap = "WRAP"` builds time out.
- **Opacity token category (`token-builder`).** First-class `_Opacity/Primitive` +
  `Opacity/Semantic` (disabled, muted, overlay/scrim, hover) on the **0–100 scale**.
- **`text/onEmphasis` color role.** The label/icon color that contrasts a
  `bg/emphasis` fill in every mode — emitted by `token-builder`, consumed by
  `component-builder` for primary/filled controls (distinct from `text/inverse`).
- **"Clip content — off by default" standard.** New section in
  `figma-component-standards.md` and a post-build audit gate: component/layout
  frames set `clipsContent = false` so outer strokes, focus rings, and shadows
  aren't sliced; clipping is reserved for deliberate cutoffs (scroll/crop frames).

### Changed
- **Figma write-back now confirms once, up front.** The status-promotion routine
  and `storybook-chromatic-builder` Step 6 surface a single batched confirmation
  before writing to Figma ("update N doc cards…"), matching the user's mental model
  and pre-empting the safety classifier instead of eating a forced round-trip.
- **Figma scripts default to the async APIs** (`getNodeByIdAsync`,
  `setCurrentPageAsync`, `setTextStyleIdAsync`, …) — the synchronous forms throw
  under the Console MCP's `dynamic-page` document mode.

### Fixed
- **Opacity rendered everything invisible.** Opacity tokens stored `0.1–0.9` were
  divided again by Figma's 0–100 `opacity` binding (→ ~0.004), blanking every
  disabled/overlay state. Primitives are now authored 0–100; `token-sync-layer`
  normalizes ÷100 on extraction so CSS/native get correct 0–1 values. The two
  skills are documented as a matched pair.
- **`resize()` silently collapsed auto-layout frames.** Calling `resize()` on an
  auto-layout frame pinned the opposite axis to `FIXED` (frames stuck at ~10px).
  Documented the re-assert pattern; the post-build audit now reads sizing modes back.
- **Storybook Controls panel was dead.** Generated stories used
  `render: () => …`, so control changes never re-rendered. Step 3 now mandates
  `render: (args) => <Component {...args} />`, and `ReactElement` slot props get
  `control: false` plus a boolean helper arg (e.g. `showAvatar`) instead of a
  broken `[object Object]` control.
- **Typography `@utility` rules were duplicated into Storybook and drifted.**
  Step 1 now checks the app's global stylesheet first and wires a single shared
  `@import` (extracted to the UI package), keeping Storybook-only concerns in a
  separate layer.
- **Storybook wouldn't start on fresh pnpm installs.** Documented adding `esbuild`
  to the root `onlyBuiltDependencies` allowlist when installing
  `@storybook/react-vite` in a pnpm workspace.
- **Icon subset names weren't validated against the package version.** Names
  removed between versions (e.g. `lucide-react` 1.x dropping brand icons) would
  build Figma components with no code counterpart. `icon-system-builder` now
  resolves every subset name against the installed/published library before
  building and reports unavailable ones.
- **Large `WRAP` grids timed out.** Skills now chunk big swatch/variant/icon grids
  into manual rows instead of one wrapped-auto-layout `figma_execute` call.

## [0.6.0] - 2026-06-06

### Added
- **Component sets are laid out as an auto-layout grid.** New "Component set
  arrangement" standard in `figma-component-standards.md`: the `ComponentSet` is a
  real auto-layout frame — one row per variant (type) stepping through its states
  across the columns, with size groups stacked vertically — instead of variants
  scattered at arbitrary coordinates. Wired into `component-builder` Step 3.
- **Focus rings get an accessibility offset.** New `Border/Semantic` `offset/focus`
  token (the `outline-offset` equivalent, aliasing the `2` width primitive). The
  component standards now require focus rings to sit 2px clear of the control edge,
  bound to that token rather than drawn flush, per WCAG focus-visibility guidance.

### Fixed
- **No more Section wrapper around artboards (regression from v0.1).** The skills
  removed the "Section may only wrap the Frame for grouping" escape hatch that was
  letting the agent re-wrap component/icon/token artboards in a `SectionNode`. The
  auto-layout Frame now sits **directly on the page**, and the skills explicitly
  override the Figma Console MCP server's "create a Section first" instruction.
  Applied across `figma-component-standards.md`, `component-builder`,
  `icon-system-builder`, and `token-sheet-builder`; the post-build audit now walks
  the parent chain to the page to catch any stray Section.

## [0.5.0] - 2026-06-04

### Added
- **Import mode runs a completeness pass.** `token-builder` import no longer does
  a 1:1 transcription of a partial source (e.g. a marketing site + brand guide).
  After preserving and organizing the user's values, it diffs them against a
  reference model of a full, flexible system and proactively proposes the missing
  pieces — derived from their existing values — as a preserve-first, opt-in menu
  (tonal ramps, neutral ramp, state colors, dark mode, elevation/radius scales,
  semantic role layer). Adds an explicit full-system checklist.
- **Post-build audit gate for all Figma-writing skills.** A single canonical
  "Post-build audit (REQUIRED before handoff)" checklist in
  `figma-component-standards.md` that reads back the actual node tree (container
  type, auto layout, bound variables, deterministic names, scope/status, visual)
  rather than trusting a screenshot. Wired into `component-builder`,
  `icon-system-builder`, and `token-sheet-builder`.
- **Scope-recognition handoff.** New `references/scaling-up-handoff.md`: when a
  step outgrows a single skill (retrofits, migrations, multi-package refactors),
  skills now surface risks and major parts, confirm scope, and brainstorm/plan
  before building — handing off to Superpowers when available, else planning
  natively. Never a hard dependency. Wired into `component-builder` (retrofit) and
  `repository-builder` (existing app).

### Fixed
- **Setup routes before brainstorming.** `figma-environment-setup` is now labelled
  a setup/process skill that runs before generic brainstorming, with explicit
  trigger phrases, so prompts like "let's set up my design system" no longer get
  hijacked by `superpowers:brainstorming`.
- **Per-category collection segmentation enforced.** `token-builder` description
  and body now lead with the one-collection-per-category-per-tier rule, so it
  stops defaulting to a two-collection (Primitives + Semantic) approach.
- **Deterministic icon acquisition.** `icon-system-builder` now treats the
  cheapest-first mechanism order as a hard gate: a known library (Lucide, Material)
  always uses a community file (#1) or importer plugin (#2), never website-SVG
  fetching (#3, the last resort). Provides named default resources so the choice is
  consistent across runs instead of improvised.
- **Layout container must be an auto-layout Frame, never a Section.** Corrected the
  self-contradictory "Section or Frame with auto layout" rule (Sections have no
  `layoutMode`), across `figma-component-standards.md` and the three skills that
  restate it. Adds a verify step.
- **Doc-card token binding enforced.** The "dogfood the design system" rule now
  includes the binding mechanics (fetch variable IDs, bind don't hardcode), a map
  of card chrome → semantic tokens, and a required read-back gate — since a
  hardcoded hex and a bound variable render identically in a screenshot.

### Changed
- **README** documents the Superpowers partner handoff for big, ambiguous work,
  framed as graceful degradation (plans natively when Superpowers isn't installed).
- **`plugin.json` version** corrected to track the release (was left at `0.3.0`
  through the `0.4.0` tag).

## [0.4.0] - 2026-06-04

### Added
- **Skill 0 intake step (Locate → Scan → Brief).** `figma-environment-setup` now
  opens by asking where to work — use the current directory, point to an existing
  project, or create a new folder — then scans for existing tooling (monorepo,
  Storybook, token pipeline, sync layer) and gives a plain-language situational
  briefing before taking any action. This replaces the old assumption that the user
  is always starting from scratch in the current directory.
- **`workspace.origin` manifest field.** Records how the user's project was
  configured at intake: `"greenfield"`, `"existing-repo"`,
  `"existing-monorepo"`, or `"unknown"`. Set once, immutable after intake.
  Downstream skills will read this to adapt behavior in future brownfield modes.
- **`workspace.detectedLayers` manifest field.** Snapshot of tooling found at
  intake time (`monorepo`, `storybook`, `tokens`, `syncLayer`) with three-state
  semantics (`null` = not yet scanned, `false` = scanned/not found, `true` =
  found). Distinct from the canonical per-skill flags — records what existed
  *before* any skill ran.
- **Manifest schemaVersion 3** — adds the two new workspace fields above and a
  new immutability rule (rule 6: `workspace.origin` must not be overwritten after
  intake).

### Fixed
- **`token-builder` read-backs now use the dynamic-page-safe APIs.** The Console
  MCP bridge runs in Figma's `dynamic-page` document mode, where the synchronous
  document-wide variable getters throw. The verification read-back now prefers the
  `figma_get_variables` tool (with `resolveAliases`), and a Prerequisites note
  directs any hand-written `figma_execute` reads to the async APIs
  (`getLocalVariableCollectionsAsync`, `getVariableByIdAsync`,
  `getVariablesByCollectionAsync`). Avoids a fail-then-retry round trip; creation
  paths were never affected.

## [0.3.0] - 2026-06-04

### Changed
- **Token systems now use per-category variable collections instead of one
  `Primitives` + one `Semantic` collection.** In Figma a mode axis (Light/Dark,
  Desktop/Mobile, Brand) belongs to the *collection*, so the old two-collection
  layout forced every category to share one mode set — dragging spacing, radius,
  and type into color's Light/Dark, where modes are meaningless. `token-builder`
  now creates one collection per category per tier (`_Color/Primitive`,
  `Color/Semantic`, `Spacing/Primitive`, `Spacing/Semantic`, `_Radius/Primitive`,
  `Radius/Semantic`, `_Typography/Primitive`, `Typography/Semantic`,
  `_Border/Primitive`, `Border/Semantic`), so each category owns its own mode
  axis and spacing can take Desktop/Mobile later without disturbing color.
- **Anti-redundancy rule replaced with a structural-consistency doctrine.** Every
  concern now gets both a primitive and a semantic collection; passthrough
  dimensional semantics are kept (they exist to carry a future mode axis) rather
  than collapsed. The one guardrail: semantic names must be real usage roles
  (`inset/md`, `width/focus`), never renamed primitive steps (`space/12`). Applied
  in both `token-builder` and the `brainstorm-before-build` import-mode guidance.
- **Naming model clarified.** In Figma, variables are `/`-grouped and omit the
  category prefix (`gray/50`, `text/primary`); the dotted form (`color.gray.50`)
  is the logical/code identity the sync layer derives by prefixing the
  collection's category.
- **`token-sync-layer` now handles the multi-collection structure** — it iterates
  N collections, treats single-mode collections as non-themed (no phantom
  `default` theme), emits brand themes from multi-mode primitive collections, and
  applies a collection→token-name mapping rule. Adapters gain a `[data-brand]`
  selector for the brand axis.

### Added
- **Border-width tokens.** Primitive `width/{0,1,2,4}` (`_Border/Primitive`) and
  semantic `width/{default,focus,emphasis}` (`Border/Semantic`). `component-builder`
  now binds component borders to them, and `token-sheet-builder` renders a
  border-width section on the Foundations page. Previously borders only had color.
- **Multi-brand model.** Brand lives as a mode axis on `_Color/Primitive` (raw
  palettes) and Theme on `Color/Semantic` (Light/Dark) — two independent axes in
  two collections, keeping each under the Figma Professional 4-modes-per-collection
  cap instead of multiplying brand × theme into one collection.

### Fixed
- **Non-color categories no longer inherit color's Light/Dark modes.** Grouping
  `space` in the same collection as `color` forced spacing to carry Light/Dark,
  which made no sense and left no room for spacing's own Desktop/Mobile axis. The
  per-category split resolves this. Verified end to end against a live Figma file.

## [0.2.3] - 2026-06-03

### Fixed
- **Finalizing a component now updates its Figma doc card.** When a component
  reached the end of the pipeline (code + stories built and approved), its Figma
  artboard kept showing the `draft` pill forever — nothing promoted it. Components
  now have an explicit lifecycle: `component-builder` creates them at `draft`, and
  `storybook-chromatic-builder` promotes them to `stable` on finalize, writing the
  new chip color (→ success) and last-updated date back into the doc card (a new
  Step 6). The status chip, its label, and the date node are now built with
  deterministic names (`Status`, `Status Label`, `Last Updated`) so the write-back
  can find them, and a canonical "Promoting a component's status" routine in
  `references/figma-component-standards.md` keeps the manifest and the artboard in
  sync. Falls back gracefully (manifest-only) when Figma isn't connected.

## [0.2.2] - 2026-06-03

### Fixed
- **`token-sheet-builder` now fully binds the Foundations page chrome to the
  system, not just the swatches.** Previously section titles, labels, and
  hex/value text kept raw fonts and hardcoded colors, and section/background
  fills were unbound — so switching the file from Dark to Light left titles and
  panels stranded (e.g. black text on a black surface) and the showcase looked
  broken. The skill now requires every text node to use a text style and every
  fill (text *and* chrome/background) to bind to a semantic color variable, and
  adds a both-modes validation step (set the non-default mode, screenshot,
  confirm legibility, restore) to catch any unbound fill before the checkpoint.

## [0.2.1] - 2026-06-03

### Fixed
- Visual-validation loop now prefers the plugin-side **`figma_capture_screenshot`**
  (bridge `exportAsync`) over the REST-based `figma_take_screenshot`, which
  frequently fails with a token/auth error. Applies to all screenshot steps
  (component cards, icon grid, Foundations page, cover page).

### Changed
- **README marketing refresh** — lead with proof badges (live Storybook, public
  Figma file) and a pipeline diagram, add a "See a real system built with it"
  showcase embedding screenshots from the
  [sample repo](https://github.com/jrpease/throughline-sample), and a "Show it off"
  badge for users. The full skill walkthrough and docs are preserved below.

## [0.2.0] - 2026-06-02

### Added
- **Cover page** — `figma-environment-setup` now builds a branded **Cover** page
  (name, author, last-updated, a clean graphic) as the file's first page, with a
  prompt to manually "Set as thumbnail" (the API can't set it).
- **`references/figma-publishing.md`** — when/how the user publishes their Figma
  file as a team library, the plan/automation constraints, and how it gates typed
  `INSTANCE_SWAP` dropdowns.
- **Manifest schemaVersion 2** — added `figma.coverPageBuilt`, `figma.canPublish`,
  `figma.libraryPublished`, `figma.publishedAt`, `components.meta` (per-component
  status + last-updated), and `components.instanceSwapUpgradePending`.
- **Documentation artboards & canvas layout** standards in
  `references/figma-component-standards.md` — token-styled doc cards, orderly
  in-Section arrangement, and a required visual-validation loop.
- **Model recommendations** documented in the README.

### Changed
- `component-builder` — soft-gates icons first (recommend, not block); wraps each
  component in a token-styled documentation card; publish-aware instance swap
  (typed dropdown when published, toggle + manual-swap fallback otherwise, with a
  tracked upgrade pass); records component status/last-updated.
- `icon-system-builder` — lays the icon set on a single documentation card and
  adds an (optional, plan-aware) library **publish checkpoint** after icons.
- `token-sheet-builder` — applies the layout discipline + visual-validation loop
  to the Foundations page.
- `repository-builder` — when `gh` is absent, **actively recommends and guides**
  installing the GitHub CLI before falling back to the manual browser path.
- `storybook-chromatic-builder` — Code Connect step notes publish state and
  pending instance-swap upgrades (without blocking the code side). **Chromatic
  defaults to full snapshots (TurboSnap off):** TurboSnap's incremental model is
  fragile for token-driven systems — token changes are global, and it misses them
  both by not tracing linked-workspace token packages and by diffing only against
  the previous branch build. Guidance now recommends snapshotting every story
  (cheap at typical counts, never misses a global token change); TurboSnap only at
  large story counts. `token-sync-layer` cross-references this on the sync PR.
- `figma-environment-setup` — now pinned to **Haiku** (lightweight scripted
  setup); also retains the launch-vs-connection troubleshooting split from before
  (npm cache `EACCES` remedy, network, missing Node).

### Deferred
- Improvement-capture → auto-PR self-improvement feature (its own future session).

## [0.1.0] - 2026-06-02

### Added
- Initial release.
- Nine skills covering the full design-to-code line: `figma-environment-setup`,
  `token-builder`, `token-sheet-builder`, `icon-system-builder`,
  `component-builder`, `repository-builder`, `token-sync-layer`,
  `storybook-chromatic-builder`, and `component-pipeline`.
- Three slash commands: `/design-system-status`, `/sync-figma-tokens`, and
  `/new-component`.
- Bundled Figma Console MCP server config (`.mcp.json`).
- Reference docs for coding level, manifest schema, sync adapters, Figma
  component standards, and brainstorm-before-build.

[Unreleased]: https://github.com/jrpease/throughline/compare/v0.23.0...HEAD
[0.23.0]: https://github.com/jrpease/throughline/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/jrpease/throughline/compare/v0.21.4...v0.22.0
[0.21.4]: https://github.com/jrpease/throughline/compare/v0.21.3...v0.21.4
[0.21.3]: https://github.com/jrpease/throughline/compare/v0.21.2...v0.21.3
[0.21.2]: https://github.com/jrpease/throughline/compare/v0.21.1...v0.21.2
[0.21.1]: https://github.com/jrpease/throughline/compare/v0.21.0...v0.21.1
[0.21.0]: https://github.com/jrpease/throughline/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/jrpease/throughline/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/jrpease/throughline/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/jrpease/throughline/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/jrpease/throughline/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/jrpease/throughline/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/jrpease/throughline/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/jrpease/throughline/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/jrpease/throughline/compare/v0.12.1...v0.13.0
[0.12.1]: https://github.com/jrpease/throughline/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/jrpease/throughline/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/jrpease/throughline/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/jrpease/throughline/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/jrpease/throughline/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/jrpease/throughline/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/jrpease/throughline/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/jrpease/throughline/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/jrpease/throughline/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/jrpease/throughline/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/jrpease/throughline/compare/v0.2.3...v0.3.0
[0.2.3]: https://github.com/jrpease/throughline/compare/v0.2.1...v0.2.3
[0.2.1]: https://github.com/jrpease/throughline/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/jrpease/throughline/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/jrpease/throughline/releases/tag/v0.1.0
