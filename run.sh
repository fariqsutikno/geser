#!/bin/sh
# Start Geser with the local MCP server. Uses port 3132, or a random free port if 3132 is busy.
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Geser MCP needs Node.js 19 or newer. Install it from https://nodejs.org and run this again."
  exit 1
fi
exec node mcp/server.js "$@"
