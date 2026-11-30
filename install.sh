#!/bin/bash
# Letta Agent Mods Installer
# Usage: ./install.sh [graphify|rea|both]
# Agent selects which mod(s) to install.

set -euo pipefail

MODE="${1:-both}"

echo "Installing Letta agent mods..."
echo "Selected: $MODE"

if [[ "$MODE" == "graphify" || "$MODE" == "both" ]]; then
    echo "Installing graphify mod..."
    cp -r mods/graphify.ts "$MEMORY_DIR/mods/" 2>/dev/null || echo "Graphify mod copy failed (MEMORY_DIR not set)"
fi

if [[ "$MODE" == "rea" || "$MODE" == "both" ]]; then
    echo "Installing REA mod..."
    cp -r mods/rea.ts "$MEMORY_DIR/mods/" 2>/dev/null || echo "REA mod copy failed (MEMORY_DIR not set)"
fi

echo "Installing skills..."
cp -r skills/* "$MEMORY_DIR/skills/" 2>/dev/null || echo "Skills copy failed"

echo "Done. Run /reload to activate."
