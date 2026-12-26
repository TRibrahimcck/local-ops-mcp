#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  getSystemSummary,
  getNetworkInterfaces,
  checkLocalPorts,
  resolveHost,
} from "./ops.js";

const server = new McpServer({ name: "local-ops-mcp", version: "1.0.0" });

const json = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
});

server.registerTool(
  "system_summary",
  {
    title: "System Summary",
    description:
      "Read-only summary of the local host: hostname, platform, release, arch, uptime, CPU, load average and memory.",
    inputSchema: {},
  },
  async () => json(getSystemSummary()),
);

server.registerTool(
  "network_interfaces",
  {
    title: "Network Interfaces",
    description:
      "List all IPv4 and IPv6 network interfaces with name, family, address and internal flag.",
    inputSchema: {},
  },
  async () => json(getNetworkInterfaces()),
);

server.registerTool(
  "check_local_ports",
  {
    title: "Check Local Ports",
    description:
      "Check TCP reachability of between 1 and 50 ports on 127.0.0.1 with a per-port timeout.",
    inputSchema: {
      ports: z
        .array(z.number().int().min(1).max(65535))
        .min(1)
        .max(50)
        .describe("TCP port numbers to probe on 127.0.0.1 (1-50 entries)."),
      timeoutMs: z
        .number()
        .int()
        .min(50)
        .max(5000)
        .optional()
        .describe("Per-port connection timeout in milliseconds (default 500)."),
    },
  },
  async ({ ports, timeoutMs }) => json(await checkLocalPorts(ports, timeoutMs ?? 500)),
);

server.registerTool(
  "resolve_host",
  {
    title: "Resolve Host",
    description: "Read-only DNS resolution returning IPv4 and IPv6 addresses for a hostname.",
    inputSchema: {
      hostname: z.string().min(1).max(253).describe("Hostname to resolve."),
    },
  },
  async ({ hostname }) => json(await resolveHost(hostname)),
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
