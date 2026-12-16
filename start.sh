#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js is not installed. Please install Node.js 18+ first."
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "[INFO] Installing dependencies..."
  npm ci --omit=dev || npm install
fi

if [ ! -d "dist" ]; then
  echo "[INFO] Building production bundle..."
  npm install
  npm run build
fi

echo "[INFO] Starting server on port ${PORT:-3003}..."
exec node server.js