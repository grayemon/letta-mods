# REA + Graphify Compatibility Guide

## Workflow order
1. Use `graphify` (`/graphify` command or `graphify` tool) for structural understanding:
   - `extract` — build initial graph
   - `callers`, `impact` — trace usage
   - `path` — shortest path between concepts
2. Use `rea` (`/rea` command or `rea` tool) for deep reverse engineering:
   - `analyze-javascript-application` — Electron/JS apps
   - `doctor` — readiness check
   - Investigation prompts guided by graphify results

## Shared resources
- Both are self-hosted only (no hosted OAuth endpoints)
- Graphify uses `graphifyy` CLI; REA uses `rea-agents` package
- Both work with the agent's `skills/` directory
