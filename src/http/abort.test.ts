import { describe, expect, test } from "bun:test";
import { serve } from "bun";
import { Index } from "../platforms/nodejs";

/**
 * Starts a server which counts requests and answers them after `delay` ms. `received` resolves
 * when the first request arrives.
 */
const withServer = async (
  delay: number,
  run: (server: { url: string; requests: () => number; received: Promise<void> }) => Promise<void>
) => {
  let requests = 0;
  let onReceived: (() => void) | undefined;
  const received = new Promise<void>((resolve) => (onReceived = resolve));
  const server = serve({
    port: 0,
    async fetch(request) {
      requests++;
      onReceived?.();
      await new Promise((resolve) => setTimeout(resolve, delay));
      const isResumable = request.url.includes("/resumable-query");
      return Response.json({ result: isResumable ? { uuid: "id", scores: [] } : "Success" });
    },
  });
  try {
    await run({ url: `http://localhost:${server.port}`, requests: () => requests, received });
  } finally {
    server.stop(true);
  }
};

const rejection = (promise: Promise<unknown>): Promise<unknown> =>
  promise.then(
    (value) => {
      throw new Error(`Expected a rejection, resolved with ${JSON.stringify(value)}`);
    },
    (error) => error
  );

const newIndex = (url: string, signal: AbortSignal | (() => AbortSignal)) =>
  new Index({ url, token: "test-token", signal });

const expectAbortError = async (promise: Promise<unknown>) =>
  expect(await rejection(promise)).toHaveProperty("name", "AbortError");

for (const [form, toOption] of [
  ["plain signal", (signal: AbortSignal) => signal],
  ["signal function", (signal: AbortSignal) => () => signal],
] as const) {
  describe(`aborted request with a ${form}`, () => {
    test("throws when the signal is already aborted", async () => {
      await withServer(0, async ({ url, requests }) => {
        const controller = new AbortController();
        controller.abort();
        const index = newIndex(url, toOption(controller.signal));

        await expectAbortError(index.fetch(["id"]));
        await expectAbortError(index.delete("id"));
        expect(requests()).toBe(0);
      });
    });

    test("throws when aborted in flight, and for later commands", async () => {
      await withServer(5000, async ({ url, requests, received }) => {
        const controller = new AbortController();
        const index = newIndex(url, toOption(controller.signal));

        const first = expectAbortError(index.query({ vector: [1], topK: 1 }));
        await received;
        controller.abort();

        await first;
        await expectAbortError(index.upsert({ id: "id", vector: [1] }));
        expect(requests()).toBe(1);
      });
    });

    test("rejects every command in flight", async () => {
      await withServer(5000, async ({ url, received }) => {
        const controller = new AbortController();
        const index = newIndex(url, toOption(controller.signal));
        const namespace = index.namespace("ns");

        const rejections = Promise.all(
          [
            index.query({ vector: [1], topK: 1 }),
            index.queryMany([{ vector: [1], topK: 1 }]),
            index.fetch(["id"]),
            index.upsert({ id: "id", vector: [1] }),
            index.update({ id: "id", vector: [1] }),
            index.delete("id"),
            index.range({ cursor: 0, limit: 1 }),
            index.reset(),
            index.info(),
            index.resumableQuery({ vector: [1], topK: 1, maxIdle: 10 }),
            namespace.query({ vector: [1], topK: 1 }),
            namespace.delete("id"),
          ].map((promise) => expectAbortError(promise))
        );
        await received;
        controller.abort();
        await rejections;
      });
    });

    test("throws from an open resumable query", async () => {
      await withServer(0, async ({ url, requests }) => {
        const controller = new AbortController();
        const { fetchNext, stop } = await newIndex(url, toOption(controller.signal)).resumableQuery(
          {
            vector: [1],
            topK: 1,
            maxIdle: 10,
          }
        );
        controller.abort();

        await expectAbortError(fetchNext(1));
        await expectAbortError(stop());
        expect(requests()).toBe(1);
      });
    });

    test("throws the abort reason", async () => {
      await withServer(0, async ({ url }) => {
        for (const reason of [new Error("page closed"), "page closed"]) {
          const controller = new AbortController();
          controller.abort(reason);
          expect(await rejection(newIndex(url, toOption(controller.signal)).info())).toBe(reason);
        }
      });
    });

    test("does not retry when aborted during the backoff", async () => {
      await withServer(0, async ({ url, requests }) => {
        const controller = new AbortController();
        const originalFetch = globalThis.fetch;
        let attempts = 0;
        globalThis.fetch = ((...args: Parameters<typeof fetch>) => {
          if (attempts++ === 0) throw new Error("simulated network error");
          return originalFetch(...args);
        }) as typeof fetch;

        try {
          const index = new Index({
            url,
            token: "test-token",
            signal: toOption(controller.signal),
            retry: {
              retries: 3,
              backoff: () => {
                controller.abort();
                return 0;
              },
            },
          });
          await expectAbortError(index.info());
          // the second attempt is rejected by fetch without reaching the server
          expect(attempts).toBe(2);
          expect(requests()).toBe(0);
        } finally {
          globalThis.fetch = originalFetch;
        }
      });
    });
  });
}
