import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

const HOST = "127.0.0.1";
const DEFAULT_BASE_URL = "http://127.0.0.1:3000";
const require = createRequire(import.meta.url);
const nextCliPath = require.resolve("next/dist/bin/next");

let serverProcess: ChildProcessWithoutNullStreams | null = null;
let serverLogs = "";
let baseUrl = DEFAULT_BASE_URL;
let ownsServer = false;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();

    server.listen(0, HOST, () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close(() => reject(new Error("Failed to allocate free port.")));
        return;
      }

      const freePort = address.port;
      server.close((closeError) => {
        if (closeError) {
          reject(closeError);
          return;
        }
        resolve(freePort);
      });
    });

    server.on("error", reject);
  });
}

async function tryFetchText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { redirect: "manual" });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  }
}

async function hasReusableLocalServer(url: string): Promise<boolean> {
  const html = await tryFetchText(`${url}/`);
  if (!html) {
    return false;
  }
  return html.includes("/policies#service-terms");
}

function runNextCommand(args: string[], label: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let logs = "";
    const child = spawn(process.execPath, [nextCliPath, ...args], {
      cwd: process.cwd(),
      env: { ...process.env, FORCE_COLOR: "0" },
      stdio: "pipe",
    });

    child.stdout.on("data", (chunk) => {
      logs += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      logs += chunk.toString();
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${label} failed (exit ${code})\n${logs.slice(-4000)}`));
    });
  });
}

async function ensureProductionBuild(): Promise<void> {
  await runNextCommand(["build"], "next build");
}

async function waitForServerReady(url: string): Promise<void> {
  const startedAt = Date.now();
  const timeoutMs = 90_000;

  while (Date.now() - startedAt < timeoutMs) {
    const html = await tryFetchText(url);
    if (html) {
      return;
    }
    await sleep(1_000);
  }

  throw new Error(
    `Server did not become ready within ${timeoutMs}ms: ${url}\nServer logs:\n${serverLogs.slice(-4000)}`,
  );
}

function stopServerProcess(): Promise<void> {
  return new Promise((resolve) => {
    if (!serverProcess || serverProcess.killed) {
      resolve();
      return;
    }

    serverProcess.once("exit", () => resolve());
    serverProcess.kill("SIGTERM");

    setTimeout(() => {
      if (serverProcess && !serverProcess.killed) {
        serverProcess.kill("SIGKILL");
      }
      resolve();
    }, 8_000);
  });
}

describe("Footer policy link e2e", () => {
  beforeAll(async () => {
    if (await hasReusableLocalServer(DEFAULT_BASE_URL)) {
      baseUrl = DEFAULT_BASE_URL;
      ownsServer = false;
      return;
    }

    await ensureProductionBuild();

    const port = await getFreePort();
    baseUrl = `http://${HOST}:${port}`;
    ownsServer = true;

    serverProcess = spawn(process.execPath, [nextCliPath, "start", "--hostname", HOST, "--port", String(port)], {
      cwd: process.cwd(),
      env: { ...process.env, FORCE_COLOR: "0" },
      stdio: "pipe",
    });

    serverProcess.stdout.on("data", (chunk) => {
      serverLogs += chunk.toString();
    });
    serverProcess.stderr.on("data", (chunk) => {
      serverLogs += chunk.toString();
    });

    await waitForServerReady(baseUrl);
  });

  afterAll(async () => {
    if (ownsServer) {
      await stopServerProcess();
    }
  });

  test("홈 footer 링크가 정책 페이지로 이동하고 4개 항목을 모두 노출한다", async () => {
    const homeHtml = await fetch(`${baseUrl}/`).then((res) => res.text());

    expect(homeHtml).toContain("/policies#service-terms");
    expect(homeHtml).toContain("/policies#privacy-policy");
    expect(homeHtml).toContain("/policies#privacy-consent");
    expect(homeHtml).toContain("/policies#marketing-consent");

    const policiesHtml = await fetch(`${baseUrl}/policies`).then((res) => res.text());

    expect(policiesHtml).toContain("서비스 이용약관");
    expect(policiesHtml).toContain("개인정보 처리방침");
    expect(policiesHtml).toContain("개인정보 수집·이용 동의");
    expect(policiesHtml).toContain("광고성 정보 수신 동의");
  });
});
