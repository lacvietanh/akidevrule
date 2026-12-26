#!/usr/bin/env bash
set -euo pipefail

# Thin launcher for install.mjs; `npx @akinet/akidevrule@latest` needs no clone.
if ! command -v node >/dev/null 2>&1; then
  echo "akidevrule: Node.js 18+ is required but 'node' was not found on PATH." >&2
  echo "Install Node 18+ (https://nodejs.org) or run: npx @akinet/akidevrule@latest" >&2
  exit 1
fi

# Read from a pipe (`curl … | bash`), the script has no file of its own and no install.mjs beside it.
if [ -z "${BASH_SOURCE[0]:-}" ]; then
  exec npx --yes @akinet/akidevrule@latest "$@" < /dev/null
fi

exec node "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/install.mjs" "$@"
