# Letta Agent Mods

Mod package for Letta agents: `graphify` (self-hosted code graph) + `rea` (reverse engineering) with compatibility.

## Install

Agent picks which mod:
```bash
./install.sh graphify  # or: rea, both
```

Requires: `MEMORY_DIR` environment variable pointing to agent memory.

## Release

Package built from agent memory (`$MEMORY_DIR`).

## Compatibility

Graphify (`/graphify`) provides structural context (`callers`, `impact`, `path`).
REA (`/rea`) provides deep binary/app analysis. Use graphify first.
