#!/bin/sh
# Gọi tool funplay-cocos-mcp trực tiếp qua HTTP khi MCP chưa nạp vào session.
# Cần Cocos Creator đang mở project này (extension autostart, port 28462).
# Dùng: sh .claude/tools/mcp.sh <tool_name> '<json args>'   |   sh .claude/tools/mcp.sh --list
# URL: MCP_URL, rồi URL của claude_code trong funplay-cocos-mcp.config.json (nếu đúng port), cuối cùng /mcp.
PORT="${MCP_PORT:-28462}"
URL="$MCP_URL"
[ -n "$URL" ] || URL=$(python -I -c "
import sys, json, urllib.parse
u = json.load(open(sys.argv[1], encoding='utf8'))['clientConfigEntries']['claude_code']['url']
p = urllib.parse.urlsplit(u)
if p.scheme in ('http', 'https') and p.port == int(sys.argv[2]): sys.stdout.write(u)
" "$(dirname "$0")/../../funplay-cocos-mcp.config.json" "$PORT" 2>/dev/null)
if [ "$1" = "--list" ]; then
  BODY='{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
else
  BODY="{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"$1\",\"arguments\":${2:-{\}}}}"
fi
curl -s -m "${MCP_TIMEOUT:-60}" -H 'Content-Type: application/json' -H 'Accept: application/json,text/event-stream' \
  -X POST "${URL:-http://127.0.0.1:$PORT/mcp}" -d "$BODY"
