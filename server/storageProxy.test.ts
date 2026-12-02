import express from "express";
import type { AddressInfo } from "net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ENV } from "./_core/env";
import { registerStorageProxy } from "./_core/storageProxy";

const originalForgeApiUrl = ENV.forgeApiUrl;
const originalForgeApiKey = ENV.forgeApiKey;
const originalFetch = globalThis.fetch;

afterEach(() => {
  ENV.forgeApiUrl = originalForgeApiUrl;
  ENV.forgeApiKey = originalForgeApiKey;
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("storage proxy", () => {
  it("redirects a storage path to the signed URL returned by Forge", async () => {
    ENV.forgeApiUrl = "https://forge.example.test/";
    ENV.forgeApiKey = "test-forge-key";

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ url: "https://cdn.example.test/birthday.mp4" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const app = express();
    registerStorageProxy(app);
    const server = app.listen(0);

    try {
      const { port } = server.address() as AddressInfo;
      const response = await new Promise<{ status: number; location?: string; cacheControl?: string }>(
        (resolve, reject) => {
          const request = originalFetch(`http://127.0.0.1:${port}/manus-storage/birthday.mp4`, {
            redirect: "manual",
          });
          request
            .then((result) =>
              resolve({
                status: result.status,
                location: result.headers.get("location") ?? undefined,
                cacheControl: result.headers.get("cache-control") ?? undefined,
              }),
            )
            .catch(reject);
        },
      );

      expect(response).toEqual({
        status: 307,
        location: "https://cdn.example.test/birthday.mp4",
        cacheControl: "no-store",
      });
      expect(fetchMock).toHaveBeenCalledOnce();

      const [forgeRequestUrl, forgeRequestInit] = fetchMock.mock.calls[0] as unknown as [
        URL,
        RequestInit,
      ];
      expect(forgeRequestUrl.toString()).toBe(
        "https://forge.example.test/v1/storage/presign/get?path=birthday.mp4",
      );
      expect(forgeRequestInit.headers).toEqual({ Authorization: "Bearer test-forge-key" });
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    }
  });

  it("redirects cleanly to /film instead of returning 500 when Forge is not configured and local file is absent", async () => {
    ENV.forgeApiUrl = "";
    ENV.forgeApiKey = "";

    const app = express();
    registerStorageProxy(app);
    const server = app.listen(0);

    try {
      const { port } = server.address() as AddressInfo;
      const result = await originalFetch(
        `http://127.0.0.1:${port}/manus-storage/nonexistent_video_file.mp4`,
        { redirect: "manual" },
      );

      expect(result.status).toBe(302);
      expect(result.headers.get("location")).toBe("/film#grandpas-shoulders-video");
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    }
  });
});
