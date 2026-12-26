import os from "node:os";
import net from "node:net";
import { resolve4, resolve6 } from "node:dns/promises";

const BYTES_PER_GB = 1024 ** 3;

const toGb = (bytes: number): number => Number((bytes / BYTES_PER_GB).toFixed(2));

export interface SystemSummary {
  hostname: string;
  platform: NodeJS.Platform;
  release: string;
  arch: string;
  uptimeSeconds: number;
  cpu: { count: number; model: string };
  loadAverage: { "1m": number; "5m": number; "15m": number };
  memory: { totalGb: number; usedGb: number; freeGb: number; usagePercent: number };
}

export function getSystemSummary(): SystemSummary {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const [load1, load5, load15] = os.loadavg();

  return {
    hostname: os.hostname(),
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    uptimeSeconds: Math.round(os.uptime()),
    cpu: {
      count: cpus.length,
      model: cpus[0]?.model.trim() ?? "unknown",
    },
    loadAverage: {
      "1m": Number((load1 ?? 0).toFixed(2)),
      "5m": Number((load5 ?? 0).toFixed(2)),
      "15m": Number((load15 ?? 0).toFixed(2)),
    },
    memory: {
      totalGb: toGb(totalMem),
      usedGb: toGb(usedMem),
      freeGb: toGb(freeMem),
      usagePercent: Number(((usedMem / totalMem) * 100).toFixed(1)),
    },
  };
}

export interface NetworkInterface {
  name: string;
  family: string;
  address: string;
  internal: boolean;
}

export function getNetworkInterfaces(): NetworkInterface[] {
  const interfaces = os.networkInterfaces();
  const result: NetworkInterface[] = [];

  for (const [name, addresses] of Object.entries(interfaces)) {
    if (!addresses) continue;
    for (const info of addresses) {
      result.push({
        name,
        family: String(info.family),
        address: info.address,
        internal: info.internal,
      });
    }
  }

  return result;
}

export interface PortStatus {
  port: number;
  open: boolean;
}

function checkPort(port: number, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const finish = (open: boolean): void => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(open);
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, "127.0.0.1");
  });
}

export async function checkLocalPorts(ports: number[], timeoutMs = 500): Promise<PortStatus[]> {
  return Promise.all(
    ports.map(async (port) => ({ port, open: await checkPort(port, timeoutMs) })),
  );
}

export interface HostResolution {
  hostname: string;
  ipv4: string[];
  ipv6: string[];
}

export async function resolveHost(hostname: string): Promise<HostResolution> {
  const [ipv4, ipv6] = await Promise.all([
    resolve4(hostname).catch((): string[] => []),
    resolve6(hostname).catch((): string[] => []),
  ]);

  return { hostname, ipv4, ipv6 };
}
