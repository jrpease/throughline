# Handoff: Figma server and bridge versions

Date: 2026-12-03

0.35.0 shipped server 1.46.0. The move to 2.5.1 and the version check are in
`docs/specs/2026-12-02-figma-server-2x.md`, with the live results and two open questions.
The live runs in `2026-11-17-live-figma-runs-handoff.md` are done.

## Small follow-ups from the 0.35.0 review, not filed

- In a product file, a component from another library shows as "untracked (no doc
  record)" on every drift run and can't be cleared (`scripts/screens.mjs`).
- An untracked component clears only when the screen is composed again.
  `commands/drift.md` doesn't say so.
- `references/figma-scripting.md`, the wrapped-grid section, says a timeout rolls the
  call back. The section above it says the script keeps running, which is right.
- `docs/specs/2026-10-14-drift.md` doesn't record what #217 changed.
