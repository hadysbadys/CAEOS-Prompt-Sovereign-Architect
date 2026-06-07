#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo "======================================"
echo " CAEOS Desktop — Building for Windows"
echo "======================================"

# ── Step 1: Build Vite frontend ──────────────────────────────
echo ""
echo "[1/4] Building React frontend..."
cd "$ROOT_DIR"
VITE_OUT_DIR="$SCRIPT_DIR/dist-frontend"
npx vite build --outDir "$VITE_OUT_DIR" --emptyOutDir
echo "      ✓ Frontend built → $VITE_OUT_DIR"

# ── Step 2: Bundle Express server (CJS) ─────────────────────
echo ""
echo "[2/4] Bundling Express server..."
mkdir -p "$SCRIPT_DIR/dist-server"
npx esbuild "$ROOT_DIR/server.ts" \
  --bundle \
  --platform=node \
  --format=cjs \
  --packages=external \
  --define:__dirname="__dirname" \
  --sourcemap=false \
  --outfile="$SCRIPT_DIR/dist-server/server.cjs"
echo "      ✓ Server bundled → dist-server/server.cjs"

# ── Step 3: Copy public assets into dist-frontend ───────────
echo ""
echo "[3/4] Copying public assets..."
if [ -d "$ROOT_DIR/public" ]; then
  cp -r "$ROOT_DIR/public/"* "$VITE_OUT_DIR/" 2>/dev/null || true
fi
echo "      ✓ Assets copied"

# ── Step 4: Install electron-builder & package ───────────────
echo ""
echo "[4/4] Packaging for Windows (portable ZIP)..."
cd "$SCRIPT_DIR"

# Install electron locally in electron-app
npm install --save-dev electron@latest electron-builder@latest 2>&1 | tail -5

# Run electron-builder
npx electron-builder --win zip --x64 \
  --config.electronVersion=$(node -e "require('../node_modules/electron/package.json').then ? '' : require('../node_modules/electron/package.json').version") \
  --config.directories.output="$SCRIPT_DIR/release" \
  2>&1

echo ""
echo "======================================"
echo " Build complete! Check electron-app/release/"
echo "======================================"
