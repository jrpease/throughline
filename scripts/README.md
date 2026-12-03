# ThroughLine scripts

The executable analog of `references/`: canonical, vetted, **zero-dependency** Node
(ESM) scripts that the brownfield skills install into a user's monorepo. Authored and
tested here; copied verbatim by `token-crosswalk-builder` into the user's
`packages/tokens/scripts/`.

| Script | Purpose | Installed as |
| --- | --- | --- |
| `validate-crosswalk.mjs` | Resolve every `newToken` against the DTCG token source; assert resolved value == `newValue`, N/N. The CI gate. | `tokens:validate` |
| `build-reverse-index.mjs` | Emit a `codeToken -> newToken` map from the crosswalk to semi-automate SCSS/Tailwind swaps. | `tokens:reverse-index` |
| `guard-token-removal.mjs` | Grep every source file the shared walker reads — `.scss`, `.css`, `.tsx?`, `.jsx?`, `.html` and the rest of `SOURCE_EXT` (minus generated + tests) for about-to-be-deleted symbols; blocks cleanup until zero references remain. | run during the cleanup phase |
| `validate-token-output.mjs` | Assert generated token output — Swift, Kotlin, or web CSS custom properties — matches its DTCG source: authored-unit fidelity and no mode collisions everywhere, plus no leaked CSS syntax and no bare unit literals in Swift and Kotlin. Fails when no emitted symbol matches a source token, and reports match rate, unparsed lines, and unemitted tokens on every run. | `tokens:validate-output` |
| `validate-adherence.mjs` | Assert the code *consuming* a design system still adheres to it: every referenced component exists, every literal variant value is one the system declares, and no colour, spacing, radius or type literal duplicates a token that already holds that value. `unnamed-control` fails a Button or IconButton (or a component whose doc record says `archetype: "button"`) with no accessible name: no text, and no `aria-label`, `aria-labelledby` or `title` on it or anything inside it. `colour-only-status` fails a Badge or Tag (or a record with `archetype: "badge"`) the same way, so its status isn't carried by colour alone. Both read script files only (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`), abstain rather than guess on anything they can't read, print how many elements they checked and abstained on, and can be switched off with `--skip`. Fails when an enabled rule had nothing to check, so a green run always means something was verified. | `adherence:check` |
| `lib/source-scan.mjs` | Shared source-tree walker (`walk`, `DEFAULT_EXCLUDES`, `SOURCE_EXT`) plus `normalizeName`, the display-name-to-code-identifier fold. Every gate that scans a consumer's repo reads it from here rather than carrying its own copy. | copied alongside `guard-token-removal.mjs`, and in the documentation set for `validate-adherence.mjs` and `verify-check.mjs` |
| `lib/crosswalk.mjs` | Shared loader + structural validation for `crosswalk.json` (used by the validator and reverse-index). | copied alongside |
| `lib/dtcg.mjs` | Shared DTCG flatten + `{alias}` resolution. Dual-node aware: a node carrying both a `$value` and children yields its own value **and** is descended into. Used by `validate-crosswalk.mjs`, `validate-token-output.mjs`, `validate-adherence.mjs`, `verify-check.mjs`, and `lib/sd-native.mjs`. | copied alongside each of those |
| `lib/sd-native.mjs` | The Style Dictionary native configuration as code: unit-aware dimension transforms, `color-mix` computation, dual-node preprocessing, platform assembly, and a per-mode source guard. Style Dictionary is a parameter, never an import. | copied alongside `validate-token-output.mjs` |
| `lib/native-literal.mjs` | Shared grammar for "is this a well-formed Swift or Kotlin literal": parses rather than pattern-matches, so an unquoted string, a raw CSS function, or any other unanticipated case fails the same way. Used by `sd-native.mjs`'s output filter and by `validate-token-output.mjs`'s invalid-literal rule. | copied alongside `validate-token-output.mjs` and `lib/sd-native.mjs` |
| `crosswalk.schema.json` | The finalized JSON Schema for `crosswalk.json` (contract + editor support). | copied beside `crosswalk.json` |
| `build-docs-digest.mjs` | Aggregate every `design-system/docs/components/*.doc.json` into `design-system/docs/index.json` + `llms.txt` for AI/human consumers. | `docs:digest` |
| `docs-check.mjs` | Drift gate — verifies each component's doc surfaces still match its canonical record (via `lib/doc-record.mjs` fingerprints). Exits 1 on drift. | `docs:check` |
| `docs-lint.mjs` | Copy lint for .doc.json records — warnings only, always exits 0 on a parseable record; the mechanical subset of `references/doc-writing-standard.md`. | `docs:lint` |
| `lib/doc-record.mjs` | Canonical record load + `canonicalFingerprint` (sha256 over the record minus `provenance`). The fingerprint every surface is stamped with. | copied alongside docs-check.mjs |
| `lib/doc-card-render.figma.js` | Figma renderer template for the doc card: finds the card by its tag, draws the doc kit on first use, and renders the `_Doc/Header` instance, the Specimen band and the Usage band. Inlined into `references/doc-card-builder.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/figma-checks.mjs` | Pure checker for the Figma stop conditions: the COMPONENT_SET assertion against the full matrix, the state matrix, the focus ring, and the focus ring's 3:1 contrast against the surfaces it's named to sit on, plus the focus-framework rules. Inlined into `references/figma-checks.md`; unit-tested against `lib/fixtures/figma-checks/`. | plugin-internal (not installed) |
| `lib/figma-checks-read.figma.js` | Figma reader that turns the live COMPONENT_SET into the checker's snapshot JSON. Inlined into `references/figma-checks.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/figma-variables-read.figma.js` | Figma helpers that resolve a colour variable's value in each mode, through aliases. Inlined into `references/figma-checks.md`, `references/figma-adherence.md` and `references/figma-compose.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/figma-adherence.mjs` | Pure checker for the Figma screen adherence gate: detached components, and raw colours, gaps, padding and radii that a variable has. A raw value no variable has is an advisory. Inlined into `references/figma-adherence.md`; unit-tested against `lib/fixtures/figma-adherence/`. | plugin-internal (not installed) |
| `lib/figma-adherence-read.figma.js` | Figma reader that turns the screens on one page into the adherence checker's snapshot JSON, read-only, including content added to an instance's slots. Inlined into `references/figma-adherence.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/figma-compose.mjs` | Pure resolver for composing a Figma screen: checks a screen description against the file's component sets, variables and text styles, and returns every error or a plan of real keys and ids. Inlined into `references/figma-compose.md`; unit-tested against `lib/fixtures/figma-compose/`. `compose-code.mjs` imports its `nearestNames`, and `gap-report.mjs` its `nearestNames` and `composeFold`. | run from the plugin (or `.throughline/scripts`) by `compose-code.mjs` and `gap-report.mjs`; not copied into consumer repos |
| `lib/figma-compose.figma.js` | Figma reader and writer for screen composition: reads the inventory, builds a `WIP:` screen from the resolver's plan with every value bound, and finalizes or discards it. Inlined into `references/figma-compose.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/design-mode.mjs` | Pure mode check for a Figma run: from what the open file has (a throughline system's own file, a connected library, the file's own parts, or nothing), mode a, b or c, with the one-line announcement. A mode can be lowered on request, never raised. Inlined into `references/figma-compose.md`. | plugin-internal (not installed) |
| `lib/figma-compose-library.mjs` | Pure merge of a connected library into the compose inventory (mode b): library sets, swap targets, variables and collections first, the file's own filling the gaps, and the value index the resolver checks raw values against. Inlined into `references/figma-compose.md`. | plugin-internal (not installed) |
| `lib/design-mode-read.figma.js` | Figma reader for the mode signals: enabled library collections, the first library instance on the named pages, local variables and sets. Inlined into `references/figma-compose.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/library-read.figma.js` | Figma reader for a connected library's variables: lists them by name and key, and imports up to 20 at a time with their values, aliases followed. Inlined into `references/figma-compose.md`; never executed as a module. | plugin-internal (not installed) |
| `lib/doc-card-plan.mjs` | Pure layout planner for the doc card's header and bands + `DOC_CARD_RENDERER_VERSION` (single source of the layout version). Inlined into `references/doc-card-builder.md`; imported by `docs-check.mjs`. | copied alongside docs-check.mjs; also inlined into the generated builder |
| `verify-check.mjs` | The verification proof bundle: records each stage's entry, and re-derives what it can rather than trusting the record. Fails on an orphaned token, a component documented without its archetype's baseline interaction states, a name that drifts between the manifest, its record and its code surface, or a recorded result the rerun contradicts. | `verify:check` |
| `lib/proof.mjs` | The proof store's vocabulary and mechanics: the stage list, entry validation, latest-wins merge, and the fingerprint the manifest pointer carries. | copied alongside `verify-check.mjs` |
| `lib/component-states.mjs` | The archetype table and resolver behind `state-incomplete` — which baseline interaction states each kind of component owes, and when to abstain. `validate-adherence.mjs` also uses it to find Badges. | copied alongside `verify-check.mjs` and `validate-adherence.mjs` |
| `lib/contrast.mjs` | The WCAG contrast maths and the semantic colour pairs behind `color-contrast` — which text role must clear which surface, in every mode, and where the rule deliberately abstains. Also inlined into `references/figma-checks.md` for the focus-ring contrast check. | copied alongside `verify-check.mjs`; also inlined into the generated Figma checks |
| `doc-card-payload.mjs` | Assemble the complete `figma_execute` body that renders one doc card, found by component name (`--node-id` once for an untagged v4 card) — record, canonical fingerprint, the `figma.docCardVariables` and `figma.docCardTextStyles` lookups, the generated snippet and the call — and print the `expectedRecordHash` the render's `summary.recordHash` must match, so a payload that changed on the way in is caught. `--status <value>` instead sets the header's `Status` variant for finalize. Reads the snippet from `../references/doc-card-builder.md`. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `doc-description.mjs` | Render a component's Figma description from its doc record (the template in the component-builder skill), print the `src` and `render` stamps for `figmaDescription` (hashed here, since the plugin sandbox has no SHA-256), and write the `figma_execute` body that sets it on the one component with that name and returns `matches`. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `render-mdx.mjs` | Render a component's Storybook MDX from its doc record, byte for byte the same each run: the fingerprint comment on line 1, a stories import or (with no stories file beside it) a titled `Meta`, record prose escaped for MDX. Prints the `storybookMdx` stamps. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `compose-code.mjs` | Composing a screen in code: `inventory` lists the system's components with their variant axes from `components.built` and the docs index, `check` resolves a screen's plan before any code is written and returns every gap with the nearest names, and `gate` runs the adherence gate on the one composed file plus three rules only a composed file is held to (`raw-value`, `scale-utility`, `off-plan`). Used by `/throughline:compose-code`. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `gap-report.mjs` | The gap report: `record` keeps each component or icon a composer asked for and the system lacks in `design-system/gaps.json` (or `design/gaps.json` when the directory has no `design-system.json`) (one hit per side and screen, latest wins), `report` ranks the open gaps by how many screens hit them as draft requests and flags a likely docs gap when most screens used one existing component instead, and `triage` marks a gap `build`, `exists` or `dropped`. Used by both compose commands and `/throughline:gap-report`. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `design-workspace.mjs` | The records a Figma run keeps from a library: `workspace` reads and writes `design/workspace.json` (the file, library links, mode; mode b without a system only); `cache init` and `cache merge` build the library cache (`design-system/library-cache.json` when the directory holds `design-system.json`, else `design/library-cache.json`) from the compose snippet's `library-list` and `library-import` output; `cache missing` names the variables no import has filled yet, leaving out ones an import skipped; `tokens` prints the library's values in the adherence gate's table shape; `system keys` records the system's variable collection keys as `figma.collectionKeys` in `design-system.json`, which is how a product file using the system as a library is told apart. Used by `/throughline:compose-figma`. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `screens.mjs` | The composed-screens store: `record` keeps each screen a composer built in `design-system/screens.json`, with the plan or description it was built from and the contract fingerprint of each component it used (variants, states, tokens), and `forget` drops one a person took over. Used by both compose commands and `/throughline:drift`. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `drift-check.mjs` | Drift: `check` re-checks every recorded code screen against today's components (broken when something it uses is gone, released when its marker is, stale when a component's contract moved) and compares generated token output to the stamp the last sync left (edited, missing, unstamped). Fails on broken screens and edited or missing output, and when it checked nothing (`--allow-empty` to permit that). `stamp` and `stamp-figma` are run by the sync; `compare-figma` diffs the live Figma variables (from `references/figma-drift.md`) against the stamp. `check` also reports components whose code is behind their doc record, against `design-system/code-stamp.json`, which `stamp-code` writes as the code builder builds each component (exit 3: no doc record yet). `compare-components` holds the live Figma components (the components snippet) against their records and fails on a difference. | `drift:check` |
| `update-check.mjs` | Says in one line when a newer ThroughLine is out, with the update command for this kind of install, or prints nothing. Asks the public npm registry for the latest version number. Always exits 0. `THROUGHLINE_NO_UPDATE_CHECK=1` turns it off. | run from the plugin (or `.throughline/scripts`); not copied into consumer repos |
| `build-doc-card-builder.mjs` | Generate `references/doc-card-builder.md` from the planner + the Figma renderer template (`lib/doc-card-render.figma.js`). `--check` gates CI. | plugin-internal (not installed) |
| `build-figma-checks.mjs` | Generate `references/figma-checks.md`, the `figma_execute` snippet for the Figma stop conditions, by inlining `lib/component-states.mjs`, `lib/contrast.mjs`, `lib/figma-checks.mjs` and `lib/figma-variables-read.figma.js` above the reader (`lib/figma-checks-read.figma.js`); `references/figma-adherence.md`, the screen adherence gate, from `lib/figma-adherence.mjs`, `lib/figma-variables-read.figma.js` and `lib/figma-adherence-read.figma.js`; and `references/figma-compose.md`, screen composition, from `lib/figma-adherence.mjs`, `lib/figma-compose.mjs`, `lib/design-mode.mjs`, `lib/figma-compose-library.mjs`, `lib/figma-variables-read.figma.js`, `lib/figma-compose-read.figma.js`, `lib/design-mode-read.figma.js`, `lib/library-read.figma.js` and `lib/figma-compose.figma.js`; and `references/figma-drift.md`, the live drift pass, as three snippets: variables from `lib/figma-variables-read.figma.js` and `lib/figma-drift-variables.figma.js`, and screens from `lib/figma-adherence.mjs`, `lib/figma-compose.mjs`, `lib/figma-compose-read.figma.js` and `lib/figma-drift-screens.figma.js`, and components from `lib/figma-drift-components.figma.js` alone. `--check` gates CI on all four. | plugin-internal (not installed) |
| `build-state-baseline.mjs` | Generate `references/state-baseline.md`, the table of which components owe which interaction states, from `lib/component-states.mjs`. The Figma executor reads the table; `verify:check` reads the module. `--check` gates CI. | plugin-internal (not installed) |
| `build-native-adapter-config.mjs` | Generate `references/native-adapter-config.md` by slicing `lib/sd-native.mjs` on its `@doc-section` markers and interleaving each fragment under its prose. Fails when module code falls outside every section, so the doc cannot silently ship incomplete. `--check` gates CI. | plugin-internal (not installed) |

**Documentation scripts — install as a set.** Copying these files without
registering them leaves a repo with a script on disk and no entry point, which
is how a stale `docs:check` went unnoticed for a full release. Both
`storybook-chromatic-builder` (first-time setup) and `/document-component`
(freshness refresh) install the same fifteen files and register the same six
scripts:

| File | npm script |
| --- | --- |
| `build-docs-digest.mjs` | `"docs:digest": "node scripts/build-docs-digest.mjs"` |
| `docs-check.mjs` | `"docs:check": "node scripts/docs-check.mjs"` |
| `docs-lint.mjs` | `"docs:lint": "node scripts/docs-lint.mjs"` |
| `lib/doc-record.mjs` | — (imported by the above) |
| `lib/doc-card-plan.mjs` | — (imported by the above) |
| `validate-adherence.mjs` | `"adherence:check": "node scripts/validate-adherence.mjs --root ../../apps --system ../.. --package <specifier> --tokens dtcg/tokens.json"` |
| `lib/source-scan.mjs` | — (imported by the above) |
| `lib/dtcg.mjs` | — (imported by the above) |
| `verify-check.mjs` | `"verify:check": "node scripts/verify-check.mjs --root ../.. --tokens dtcg/tokens.json"` |
| `lib/proof.mjs` | — (imported by the above) |
| `lib/component-states.mjs` | — (imported by the above) |
| `lib/contrast.mjs` | — (imported by the above) |
| `drift-check.mjs` | `"drift:check": "node scripts/drift-check.mjs check --system ../.. --allow-empty"` |
| `compose-code.mjs` | — (imported by the above) |
| `lib/figma-compose.mjs` | — (imported by the above) |

`drift:check` is registered with `--allow-empty` because a repo has nothing for it
to check until a screen is composed or `/throughline:sync-figma-tokens` stamps the
token output, and an upgraded repo would otherwise fail CI until its next sync. It
still prints "nothing checked" on such a run; drop the flag once a stamp exists if
an empty run should fail.

A refresh that adds a file must also add its npm script; check `package.json`
for all six npm scripts every time, not just the file that changed.

`verify:check`, like `adherence:check`, carries placeholder paths the installing
skill substitutes for the repo's real layout. Dropping `--tokens` rather than
substituting it is how a repo ends up with a rule that never runs: with no token
source there is nothing to read, so the gate reports both `orphan-token` and
`color-contrast` as skipped on every run — two stop conditions disabled by their
own registration.

The registered form carries a single `dtcg/tokens.json`, and a system whose
values span modes registers **one `--tokens` per mode file**, because each source
file is its own mode. Registering a multi-mode system with a single `--tokens`
flag leaves a script that checks Light and reports that it checked one mode —
quieter than the dropped `--tokens` failure above it, and just as wrong.

The crosswalk contract is documented in
`${CLAUDE_PLUGIN_ROOT}/references/crosswalk-schema.md`.

## Usage

```bash
node validate-crosswalk.mjs --crosswalk crosswalk.json --tokens dtcg/tokens.json
node build-reverse-index.mjs --crosswalk crosswalk.json --out crosswalk.reverse.json
node guard-token-removal.mjs --root . --symbols symbols-to-remove.txt
node validate-adherence.mjs --root ../../apps --system ../.. --package @acme/ui --tokens dtcg/tokens.json
node validate-token-output.mjs --source dtcg/primitives.json --source dtcg/semantic.dark.json --output css/tokens.css --platform shadcn --block .dark --min-match 1
node verify-check.mjs --root ../.. --tokens dtcg/tokens.json
node verify-check.mjs --record --stage component-builder --subject Button --entry entry.json
```

`validate-adherence.mjs` takes every path explicitly because cwd is the package
holding the script, not the repo root. `--system` has no default: defaulting it
to `--root` resolves to a path that does not exist. `--tokens` is repeatable, so
a system whose values span mode files passes each one. An alias resolves against
every `--tokens` file, so a semantic file can point at primitives in another, and
the report's `colour:` line counts the colour tokens it skipped as unresolvable or
non-hex. Files inside the package
that owns a `--tokens` file are not scanned when that package sits beneath
`--root`, and the report prints an `excluded:` line naming it. A tag whose name
starts with a built component's name and continues with a capital letter
(`CardTitle` for `Card`) is read as part of that component, and the report lists
each one on a `parts:` line. `--skip <rule>`
switches a rule off entirely (a name that isn't a rule exits `2`, rather than
skipping nothing), and a skipped rule is absent rather than inert, which
is the supported answer for a repo the rule cannot apply to (a Vue, Svelte or
Angular app has no JSX for the component rules to read). An Angular `.html`
template is read through its styling attributes only: `style`, `class`,
`ngStyle`, `ngClass`, the SVG colour attributes (`fill`, `stroke`, `stop-color`,
`flood-color`, `lighting-color`, `color`), and their bindings (`[attr.fill]`,
`[style.color]`). Text content, `data-*`, `href`, comments and unquoted values
are not read. Colour is read from all of these. Dimensions are read only where a
property name sits beside the value: `prop: value` in `style` or `ngStyle`, and
an arbitrary-value class like `p-[12px]`. `[style.padding.px]="12"` is not.
`--skip token-exists-for-dimension`
is the answer for a system with no spacing, radius or type tokens, which
otherwise fails as `dimension-rule-inert`.

`validate-token-output.mjs` reads web output as CSS custom properties for
`--platform shadcn`, `tailwind` and `vanilla-css`. `mui` exits `2`: a MUI theme,
like a Tailwind v3 JavaScript config, has no custom properties to read, and
isn't checked yet (#127). Web puts every mode in one file, so run the gate once
per mode block, passing the sources that block was built from. `--block` names
the block by its enclosing at-rules and selector, joined by single spaces:
`:root`, `.dark`, `[data-theme="light"]`, `@media (min-width: 768px) :root`,
`@theme inline`. A file with one block needs no `--block`. A file with several,
or a `--block` that isn't there, exits `2` and lists every block with its
declaration count, so the exact key is in the error. A build split across files
passes each one as another `--output`: everything declared in any of them counts
as declared, and a token declared in any block counts as emitted. Six rules fail
a web run:

- `unit-fidelity` — the value changed magnitude, or a ratio gained a unit, or a
  length lost one (`16` → `16rem`, `1.1` → `1.1rem`, `16px` → `16`). `16` →
  `1rem` passes.
- `reference-fidelity` — a declaration's `var()`s don't name the tokens its
  source references.
- `dangling-reference` — a `var()` to a variable no `--output` declares, unless
  the source wrote that `var()` itself.
- `no-unresolved-reference` — a `{reference}` reached the CSS unresolved.
- `invalid-value` — `[object Object]`, `NaN` or `undefined` was written into the
  CSS.
- `unverifiable-dimension` — a dimension came out in a form the gate can't
  compare, so it was never checked.

Nothing fails for being CSS: `var()`, `calc()`, `color-mix()` and units are all
legal output. On `shadcn` and `tailwind`, a declaration with no source token
whose whole value is a `var()` to a declared variable is an alias layer
(`--background: var(--color-bg-canvas)`). The report counts aliases on their own
line and leaves them out of the match rate, so `--min-match 1` still holds.

`verify-check.mjs` has two modes. The **gate** — `--root <dir>`, repeatable
`--tokens` and `--source`, repeatable `--skip` — reads the proof store at
`design-system/proof/`, re-derives every check a stage recorded as `derived`, and
fails on `orphan-token`, `state-incomplete`, `name-drift`, `color-contrast`,
`proof-missing`, `proof-stale`, `proof-contradicted`, `nothing-verified`,
`orphan-rule-inert` and `contrast-rule-inert`.
`archetype-unknown` and `proof-unadopted` are informational. With no `--source`
the walk covers `--root`; the package that owns a `--tokens` file is set aside
either way, and the report prints an `excluded:` line naming it — without that,
generated token output binds every semantic token to itself and `orphan-token`
can never fire. The **recorder** — `--record --stage <name> [--subject <Name>]
--entry <file.json>` — merges one entry into that stage's file, recomputes its
fingerprint and stamps the manifest's `verification` pointer. Skills call it;
nothing hand-writes the store or hand-computes a hash.

`--skip <rule>` switches a rule off entirely, and a skipped rule is absent rather
than inert. A name that isn't one of the four rules exits `2`: `colour-contrast`
is a typo here, not a skip. With no `--tokens` there is no token source to read, so
`orphan-token` and `color-contrast` are reported as skipped rather than passed.

`color-contrast` compares the semantic colour pairs the system's own role
definitions already promise — `text/onEmphasis` over `bg/emphasis`, each status
text over its own status background, and so on. Each `--tokens` file is one
**mode**, and a pair has to clear WCAG AA's 4.5:1 for normal text in every one of
them: a system that passes in Light and fails in Dark fails. A pair whose roles
are absent from a mode abstains rather than passing, which is why a run that
recognised no role anywhere fails as `contrast-rule-inert` instead of reporting a
clean sweep. `text/disabled` is excluded, because WCAG 1.4.3 exempts inactive
components and a disabled role is deliberately low-contrast. A translucent
foreground is composited over its background and compared; a translucent
background is skipped and counted, because what sits behind it is a layout fact
the token tier does not hold. Every number on the report's `contrast:` line is a
pair, in the mode it occurred in. `--skip color-contrast` is the escape hatch for
a system whose roles are named differently. The orphan rule counts
a token as bound when its normalized key appears anywhere in a scanned file, so
`color.bg.primary` is bound by a mention of `color.bg.primary.hover`: every miss
is an orphan reported as bound, never a correct system failed. A `derived` check
is one the gate recomputes off disk, and its recorded result is a cache that must
agree — a disagreement is `proof-contradicted`. An `attested` check is an agent's
live observation of something the CLI cannot read, printed informationally and
never the reason a run passes. See
`${CLAUDE_PLUGIN_ROOT}/references/proof-bundle.md`.

Exit codes: `0` success, `1` validation/guard failure (mismatch, missing token,
conflict, or remaining reference), `2` bad CLI arguments.

## How the skill installs these

The file lists live in the skills, as `src` → `dest` copy lines that
`ci/validate-install-sets.mjs` checks. They are not repeated here, so they can't
drift.

`token-crosswalk-builder` copies the files in its Step 2 list
(`skills/token-crosswalk-builder/SKILL.md`) into the user's `packages/tokens/`,
then wires `packages/tokens/package.json`:

```jsonc
"scripts": {
  "tokens:validate": "node scripts/validate-crosswalk.mjs --crosswalk crosswalk.json --tokens dtcg/tokens.json",
  "tokens:reverse-index": "node scripts/build-reverse-index.mjs --crosswalk crosswalk.json --out crosswalk.reverse.json"
}
```

`token-sync-layer` copies its token-toolkit list
(`skills/token-sync-layer/SKILL.md`, Step 4) and wires `"tokens:validate-output"`.
The files travel together: `sd-native.mjs` and the validator both import
`lib/dtcg.mjs` and `lib/native-literal.mjs`, so installing any one of them alone
breaks at import time.

The scripts version with the user's repo so their CI runs them locally — a path
inside the plugin install would not be reachable from the user's CI.

## Tests

Run the suite from the repo root (no install step — uses only Node built-ins):

```bash
node --test
```

This auto-discovers every `**/*.test.mjs` recursively. Don't use
`node --test scripts/` — a directory positional is treated as a test name on
Node >=21 and errors; a `scripts/*.test.mjs` glob silently skips `scripts/lib/`.

## Multi-agent adapters (`scripts/adapters/`)

`SKILL.md`/`commands`/`.mcp.json` are the canonical source. Generated Cursor,
Codex, and generic-AGENTS.md adapters live in `adapters/<target>/` and are
committed. After editing any skill or command, regenerate:

    node scripts/adapters/generate.mjs

CI runs `node scripts/adapters/generate.mjs --check` and fails if the committed
`adapters/` tree is stale. Never hand-edit files under `adapters/` — edit the
source and regenerate.

Users install a target into their own project with the installer, which copies
the committed `adapters/<target>/` tree plus the runtime payload
(`references/` + `scripts/`, minus `scripts/adapters/`) into `.throughline/`,
rewriting `${CLAUDE_PLUGIN_ROOT}` → `.throughline`:

    npx @radicool/throughline@0.36.0 init --target=cursor|codex|generic

See `scripts/install.mjs` (pure core + CLI + `install.test.mjs`).

## Documentation scripts

`docs:digest` and `docs:check` operate on the folder-resident documentation store
at `design-system/docs/`. Both share `lib/doc-record.mjs` (record loading +
fingerprinting). `docs:check` re-reads repo surfaces (Storybook MDX); Figma
surfaces are marked `edit-unverified` and are checked live by the Figma-connected
skills. See `${CLAUDE_PLUGIN_ROOT}/references/component-doc-schema.md` for the
record schema and fingerprint contract.
