---
name: reverse-engineer-anything
description: Connects REA (Reverse Engineer Anything) to Letta for analyzing native binaries, JavaScript/Electron apps, .NET assemblies, Android apps, websites, and firmware. Use when investigating how a feature works, comparing versions, decompiling code, or building reconstructions from evidence. Before deep REA analysis, use the self-hosted `graphify` skill/tool (`/graphify` or `graphify` tool) for structural code-graph context (callers, impact, community detection) to guide REA's focus. REA runs via its MCP server and CLI (`npx rea-agents@latest`); setup registers it with the agent.
metadata:
  version: "1"
---

# REA Integration (Reverse Engineer Anything)

## When to use
- User asks about how an app feature works
- Need to inspect binaries, JavaScript, Electron apps, .NET, Android, or firmware
- Need evidence-based explanations with file/line references
- Before REA deep analysis, run `/graphify` for structural code-graph context

## Setup (one-time per agent)
```bash
npx rea-agents@latest setup --client claude_code --dry-run
```
Review plan, approve, restart agent. Setup writes `mcpServers.rea` configuration and installs the bundled skill.

## Connection state
- REA MCP server: registered by `npx rea-agents@latest setup`
- REA tools: discoverable via the agent's tool list
- REA CLI: available as `npx -y rea-agents@latest <command>`
- Graphify compatibility: `graphify` (self-hosted) and `rea` work together — graphify provides structural context, REA provides deep binary/app analysis

## Key commands
- `npx -y rea-agents@latest doctor --client claude_code --json` — health check
- `npx -y rea-agents@latest analyze-javascript-application <path> --json` — static JS/Electron inspection (no native engine needed)
- `npx -y rea-agents@latest mcp` — start MCP server manually if needed

## Compatibility with graphify
Always prefer `/graphify` (self-hosted graphify CLI) first for:
- `callers` / `impact` / `path` / `explain` on codebases
- Community detection to find relevant modules
Then use `/rea` for deep binary/app inspection guided by graphify results.
