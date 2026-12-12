import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { Index } from "./cloudflare";

const ENV_KEYS = [
  "UPSTASH_VECTOR_REST_URL",
  "UPSTASH_VECTOR_REST_TOKEN",
  "NEXT_PUBLIC_UPSTASH_VECTOR_REST_URL",
  "NEXT_PUBLIC_UPSTASH_VECTOR_REST_TOKEN",
  "UPSTASH_DISABLE_TELEMETRY",
] as const;

const originalFetch = globalThis.fetch;

type CapturedRequest = {
  url: string;
  headers: Record<string, string>;
};

const mockFetch = () => {
  const requests: CapturedRequest[] = [];
  globalThis.fetch = (async (input: unknown, init?: RequestInit) => {
    requests.push({
      url: String(input),
      headers: { ...(init?.headers as Record<string, string>) },
    });
    return new Response(JSON.stringify({ result: {} }), { status: 200 });
  }) as unknown as typeof fetch;
  return requests;
};

describe("cloudflare Index environment variables", () => {
  const savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    for (const key of ENV_KEYS) {
      const value = savedEnv[key];
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  test("reads UPSTASH_VECTOR_REST_URL and UPSTASH_VECTOR_REST_TOKEN from process.env", async () => {
    process.env.UPSTASH_VECTOR_REST_URL = "https://env.example.com";
    process.env.UPSTASH_VECTOR_REST_TOKEN = "env-token";
    const requests = mockFetch();

    const index = new Index({ retry: false });
    await index.info();

    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe("https://env.example.com/info");
    expect(requests[0].headers.authorization).toBe("Bearer env-token");
  });

  test("prefers NEXT_PUBLIC_UPSTASH_VECTOR_REST_* over UPSTASH_VECTOR_REST_* in process.env", async () => {
    process.env.UPSTASH_VECTOR_REST_URL = "https://fallback.example.com";
    process.env.UPSTASH_VECTOR_REST_TOKEN = "fallback-token";
    process.env.NEXT_PUBLIC_UPSTASH_VECTOR_REST_URL = "https://public.example.com";
    process.env.NEXT_PUBLIC_UPSTASH_VECTOR_REST_TOKEN = "public-token";
    const requests = mockFetch();

    const index = new Index({ retry: false });
    await index.info();

    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe("https://public.example.com/info");
    expect(requests[0].headers.authorization).toBe("Bearer public-token");
  });

  test("Index.fromEnv() without an env argument falls back to process.env", async () => {
    process.env.UPSTASH_VECTOR_REST_URL = "https://from-env.example.com";
    process.env.UPSTASH_VECTOR_REST_TOKEN = "from-env-token";
    const requests = mockFetch();

    const index = Index.fromEnv(undefined, { retry: false });
    await index.info();

    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe("https://from-env.example.com/info");
    expect(requests[0].headers.authorization).toBe("Bearer from-env-token");
  });

  test("disables telemetry headers when process.env.UPSTASH_DISABLE_TELEMETRY is set", async () => {
    process.env.UPSTASH_DISABLE_TELEMETRY = "1";
    const requests = mockFetch();

    const index = new Index({
      url: "https://cf.example.com",
      token: "cf-token",
      enableTelemetry: true,
      retry: false,
    });
    await index.info();

    expect(requests).toHaveLength(1);
    expect(requests[0].headers["Upstash-Telemetry-Sdk"]).toBeUndefined();
    expect(requests[0].headers["Upstash-Telemetry-Platform"]).toBeUndefined();
  });

  test("does not access process.env when url, token, and enableTelemetry: false are explicit", async () => {
    const requests = mockFetch();
    const envDescriptor = Object.getOwnPropertyDescriptor(process, "env");
    Object.defineProperty(process, "env", {
      configurable: true,
      get() {
        throw new Error("process.env should not be accessed");
      },
    });

    try {
      const index = new Index({
        url: "https://cf.example.com",
        token: "cf-token",
        enableTelemetry: false,
        retry: false,
      });
      await index.info();
    } finally {
      if (envDescriptor) {
        Object.defineProperty(process, "env", envDescriptor);
      }
    }

    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe("https://cf.example.com/info");
    expect(requests[0].headers.authorization).toBe("Bearer cf-token");
    expect(requests[0].headers["Upstash-Telemetry-Sdk"]).toBeUndefined();
    expect(requests[0].headers["Upstash-Telemetry-Platform"]).toBeUndefined();
  });
});
