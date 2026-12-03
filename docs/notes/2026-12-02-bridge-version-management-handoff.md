# Handoff: Figma server and bridge versions

Date: 2026-12-03

0.36.0 shipped server 2.5.1 with bridge 2.1.2, the version warning, and the notice that a
newer ThroughLine is out. The design and live results are in
`docs/specs/2026-12-02-figma-server-2x.md`.

## Not tested

- A command that writes to Figma, typed from start to finish on 2.5.1. The scripted write
  tests in `ci/figma-live-run.mjs` passed, and so did `/throughline:check-figma`.
- Anything that needs a Figma access token.
- The live run's doc-kit cleanup since its last fix, in a real file. It passed against a
  stand-in for Figma.

## Open questions

Both are in the spec: how often to review the server version, and whether to ask
`figma-console-mcp` not to replace a newer bridge with an older one.

## Follow-ups

Filed as #222 (drift lists other libraries' components as untracked) and #223 (three doc
fixes).
