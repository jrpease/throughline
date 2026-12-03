---
description: Show a plain-language summary of where this folder stands — the design system's state, or the library it designs on — what's set up, what's not, and sensible next steps.
---

Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/update-check.mjs`. If it prints a line, a
newer ThroughLine is out: pass that line on once, then carry on without waiting for an
answer. If it prints nothing or fails, say nothing about it.

Next, check which kind of folder this is. If `design-system.json` is missing,
skip straight to the last two paragraphs (a library folder, or nothing set up)
and stop there. Otherwise, read `design-system.json` and present a clear,
plain-language summary of where the user's design system stands. This is the "where am I?" command — especially
valuable for users who don't want to read raw JSON.

Report, in friendly prose (not a JSON dump), scaled to `user.codingLevel`:

- **Figma:** connected? which mechanism? which file?
- **Tokens:** primitives / semantic / styles built? how many collections? intake
  mode? two- or three-tier?
- **Foundations page, Icons:** built? icon library + version + whether the code
  package is installed?
- **Components:** which have been built in Figma?
- **Repo:** what stage (folder / local-git / github)? remote?
- **Sync:** which platforms/adapters? any custom adapters? when last run?
- **Storybook:** initialized? Chromatic? Code Connect?
- **Coding level + UI framework** on record.
- **Gaps:** if `design-system/gaps.json` exists, read it and give the number of
  gaps whose `status` is `"open"`: components or icons a composed screen asked for
  that the system doesn't have. Point at `/throughline:gap-report` to triage them.
- **Drift:** run
  `node ${CLAUDE_PLUGIN_ROOT}/scripts/drift-check.mjs check --system <dir> --allow-empty --json`
  (exit 1 only means it found drift; it's not a failed step) and give its `counts` in one line: composed screens broken, stale and released,
  generated token files edited or missing, and components whose code is behind. Skip the line when `empty` is true.
  Point at `/throughline:drift` for the detail and the live Figma half.
- **Retrofit** (brownfield only — skip the whole block if `tokens.intakeMode` isn't
  `"retrofit"` and `audit.ranAt` is null):
  - Audit: has it run (`audit.ranAt`)? If so, the code-surface counts
    (`audit.codeSurface`), the Figma inventory (`audit.figmaInventory` — variables,
    bindings, text/effect styles, modes), and how semantic the system is
    (`audit.percentSemantic`).
  - Crosswalk: is it built (`tokenCrosswalk.path`)? The status counts
    (`tokenCrosswalk.statusCounts`) and whether the validator is passing
    (`tokenCrosswalk.validatorPassing`).
  - Retrofit progress: which phase (`retrofit.phase`), and whether the decision journal
    was scaffolded (`retrofit.journalScaffolded`).

Then suggest **sensible next steps** based on what's missing — e.g. "You've got
tokens and a repo but haven't synced yet — want to run `/sync-figma-tokens`?" or
"No components yet — want to build your foundational set?" Offer, don't force.

For a brownfield system, suggest the next retrofit step from the state: no audit yet
→ "want to run `design-system-audit` to size the retrofit?"; audited but no crosswalk
→ "want to build the crosswalk with `token-crosswalk-builder`?"; mid-retrofit
(`retrofit.phase` set, not `"done"`) → "want to resume the retrofit at the `<phase>`
phase with `retrofit-planner`?".

If `design-system.json` doesn't exist but `design/workspace.json` does, this
folder designs screens on a Figma library rather than its own system. Say so, as
"mode 2: a library your team uses" (the README's numbering; never the letter).
Name the Figma file (`fileKey`) and the libraries the workspace records, then
point at `/throughline:compose-figma` to design more screens and, if
`design/gaps.json` exists, `/throughline:gap-report` to triage what the library
was missing. Don't offer system setup unless the user asks for a system.

Only when neither file exists, explain that nothing has been set up in this
folder yet and offer to run `/throughline:start`, which asks whether they're
building a system or designing on a library.
