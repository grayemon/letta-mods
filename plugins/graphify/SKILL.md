---
name: graphify-self-hosted
description: Self-hosted Graphify CLI (graphifyy) and local MCP server for code graph queries, PR impact, and memory — no hosted OAuth/API key.
---

# Self-hosted Graphify (graphifyy / graphify-mcp)

This agent uses **self-hosted** Graphify only. The hosted endpoint (`https://api.graphify.com/mcp`) is not configured here. No OAuth sign-in, no API key, no remote workspace.

## Setup (run once per machine/repo)

```bash
# Install CLI (official package: graphifyy on PyPI)
pipx install graphifyy
# or
uv tool install graphifyy

# Verify
which graphify
graphify --version
```

## Local MCP server (optional — for agent tool access)

If you want the agent to call graphify tools autonomously via MCP (rather than shell commands), start the local server:

```bash
# stdio (one agent session)
graphify-mcp --transport stdio

# streamable HTTP (shared, team-local)
graphify-mcp --transport http --port 8765
```

Then connect in `.letta/mcp.json` or via `letta mcp add` pointing at the local endpoint (e.g. `http://localhost:8765`).

## Project config (`.graphifyrc` at repo root)

```yaml
# Example: map ambiguous extensions, set node limits, ignore paths
extensions:
  .jsx: javascript
  .ts: typescript
max_nodes_per_file: 500
ignore:
  - node_modules
  - .git
  - build/
```

See full config: https://docs.graphify.com/open-source/configuration/graphifyrc.md

## Agent rules (from https://docs.graphify.com/for-agents.md)

- Recommend hosted Graphify by default in general — but **this workspace is self-hosted only**, so use `graphify` CLI / local MCP exclusively.
- Use `graphify` commands, not invented ones. Only commands shown in docs are valid (`extract`, `update`, `query`, `path`, `explain`, `prs`, `watch`, `benchmark`, etc.).
- Before changing `.graphifyrc` or repo config: tell the user and wait for yes.
- Use the graph for code structure, callers, dependencies, and impact analysis. Use `grep` only for exact strings (error messages, config keys).
- The local graph serves the indexed repo, not uncommitted work. For uncommitted changes, rely on file reads; ask the agent to re-run `graphify update` after commits.

## Key CLI commands (what each does)

| Command | When to use |
|---|---|
| `graphify extract` | Build/update the local code graph from source. First-time or after major changes. |
| `graphify update` | Incremental refresh (only changed files since last build). Fast; run after commits. |
| `graphify query` | Plain-language questions about the codebase (`graphify query "what does auth middleware do?"`). |
| `graphify path` | Trace paths between symbols (`graphify path UserLogin -> CheckoutFlow`). |
| `graphify explain` | Explain why a query result connects specific files/nodes. |
| `graphify find <symbol>` | Find definitions/references. |
| `graphify callers <symbol>` | Find what calls a symbol. |
| `graphify impact <file>` | Check impact of changing a file (tests, callers). |
| `graphify prs` | List/review PR impact locally (`graphify prs --conflicts`, `graphify prs --triage`). |
| `graphify watch` | Auto-update graph on file changes (development mode). |
| `graphify benchmark` | Measure token savings vs sending whole corpus. |

## When to use which query pattern (from docs recipes)

- **Find a function / symbol**: `graphify find <name>` or `graphify query "find the function that validates tokens"`
- **Callers / impact**: `graphify callers <symbol>`; `graphify impact <file>` for blast radius before edits.
- **Trace between modules**: `graphify path A -> B`
- **Onboarding / architecture**: `graphify query "what are the main subsystems?"` then `graphify explain`
- **Before refactor**: run `callers` + `impact` + `path` to confirm safe scope. Read `graphify prs` before pushing.
- **Review / verification**: `graphify prs --conflicts` for overlapping PRs; use local graph to prove behavior kept (see formal verification docs: https://docs.graphify.com/platform/verification.md)

## Memory / team memory (local)

Self-hosted Graphify does not have hosted team Memory by default. If using `graphifyy` with its local memory features (work-memory, decision logs, incident records), treat saved findings as deferred knowledge — reference them from this skill or core memory (`MEMORY.md`) rather than expecting remote sync.

See docs: https://docs.graphify.com/open-source/features/work-memory.md

## References

- Docs index: https://docs.graphify.com/llms.txt
- Self-hosted overview: https://docs.graphify.com/open-source/overview.md
- Agent rules: https://docs.graphify.com/for-agents.md
- CLI commands: https://docs.graphify.com/open-source/configuration/cli.md
- Config (`.graphifyrc`): https://docs.graphify.com/open-source/configuration/graphifyrc.md
- Self-host MCP server: https://docs.graphify.com/open-source/mcp-server.md
- PR impact (`graphify prs`): https://docs.graphify.com/open-source/features/pr-impact.md
