# local-ops-mcp

[![CI](https://github.com/TRibrahimcck/local-ops-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/TRibrahimcck/local-ops-mcp/actions/workflows/ci.yml)

Read-only local operations MCP server written in TypeScript. It exposes safe,
inspection-only tools about the machine it runs on and uses **only built-in
Node.js modules** (`os`, `net`, `dns/promises`). It never runs shell commands
and never modifies anything.

## Tools

| Tool | Input | Description |
| --- | --- | --- |
| `system_summary` | — | Hostname, platform, release, arch, uptime, CPU count/model, load average, memory (GB + usage %). |
| `network_interfaces` | — | All IPv4/IPv6 interfaces: name, family, address, internal flag. |
| `check_local_ports` | `ports: number[]` (1–50), `timeoutMs?: number` | TCP reachability check on `127.0.0.1` with a per-port timeout. |
| `resolve_host` | `hostname: string` | Read-only DNS lookup returning IPv4/IPv6 addresses. |

## Requirements

- Node.js >= 18

## Install & build

```bash
npm install
npm run build
```

Other scripts:

```bash
npm run typecheck   # type-check without emitting
npm start           # run the built server (dist/index.js) over stdio
```

## MCP client configuration

The server speaks MCP over stdio. Point your client at the built entry file
`dist/index.js` with an absolute path. Compatible with Claude Code, LM Studio,
Ollama and other stdio MCP clients.

```json
{
  "mcpServers": {
    "local-ops": {
      "command": "node",
      "args": ["/absolute/path/to/local-ops-mcp/dist/index.js"]
    }
  }
}
```

On Windows use a full path with escaped backslashes or forward slashes, e.g.
`"C:/Users/you/local-ops-mcp/dist/index.js"`.

## Example prompts

- "Show me a summary of this machine's CPU and memory."
- "List all network interfaces and tell me which ones are internal."
- "Check whether ports 80, 443, 3000 and 5432 are open on localhost."
- "Resolve the IPv4 and IPv6 addresses for example.com."

## License

MIT — see [LICENSE](LICENSE).
