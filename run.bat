@echo off
rem Start Geser with the local MCP server. Uses port 3132, or a random free port if 3132 is busy.
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Geser MCP needs Node.js 19 or newer. Install it from https://nodejs.org and run this again.
  exit /b 1
)
node "mcp\server.js" %*
