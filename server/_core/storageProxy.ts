import fs from "fs";
import path from "path";
import type { Express, Request, Response } from "express";
import { ENV } from "./env";
import { resolveLocalStoragePath } from "../storage";

const PROXY_MIME_BY_EXT: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function streamLocalFile(req: Request, res: Response, fullPath: string) {
  const stat = fs.statSync(fullPath);
  const fileSize = stat.size;
  const ext = path.extname(fullPath).toLowerCase();
  const contentType = PROXY_MIME_BY_EXT[ext] || "application/octet-stream";
  const range = req.headers.range;

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? parseInt(match[2], 10) : fileSize - 1;
      if (start < fileSize && end < fileSize && start <= end) {
        res.status(206);
        res.set({
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(end - start + 1),
          "Content-Type": contentType,
        });
        fs.createReadStream(fullPath, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.status(200);
  res.set({
    "Accept-Ranges": "bytes",
    "Content-Length": String(fileSize),
    "Content-Type": contentType,
  });
  fs.createReadStream(fullPath).pipe(res);
}

export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/*", async (req, res) => {
    const rawKey = (req.params as Record<string, string | undefined>)[0];
    if (!rawKey) {
      res.status(400).send("Missing storage key");
      return;
    }
    let decodedKey: string;
    try {
      decodedKey = decodeURIComponent(rawKey);
    } catch {
      res.status(400).send("Invalid storage key");
      return;
    }
    const key = decodedKey.replace(/\\/g, "/").replace(/^\/+/, "");
    if (!key || decodedKey.includes("\0") || key.includes("..") || key.startsWith("music-private/") || key.includes("/music-private/")) {
      res.status(403).send("Forbidden");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      // Standalone hosting fallback: serve from local storage_uploads if present,
      // otherwise redirect cleanly to the Film showcase instead of returning a 500 error.
      try {
        const localPath = resolveLocalStoragePath(key);
        if (fs.existsSync(localPath) && fs.statSync(localPath).isFile()) {
          streamLocalFile(req, res, localPath);
          return;
        }
      } catch {
        // Invalid path traversal or missing file — fall through to clean redirect
      }
      res.set("Cache-Control", "no-store");
      res.redirect(302, "/film#grandpas-shoulders-video");
      return;
    }

    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
      );
      forgeUrl.searchParams.set("path", key);

      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });
      if (!forgeResp.ok) {
        const body = await forgeResp.text().catch(() => "");
        console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }

      const { url } = (await forgeResp.json()) as { url: string };
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }

      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch (err) {
      console.error("[StorageProxy] failed:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}
