// 本地预览 out/ 的最小静态服务器（0 依赖，只为 npm run preview 用）
// 生产不需要它：EdgeOne Pages 直接托管 out/ 目录
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../out/", import.meta.url));
const PORT = Number(process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
};

async function resolve(pathname) {
  let p = decodeURIComponent(pathname.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = join(ROOT, normalize(p));
  try {
    const s = await stat(file);
    if (s.isDirectory()) return { file: join(file, "index.html"), status: 200 };
    return { file, status: 200 };
  } catch {
    return { file: join(ROOT, "404.html"), status: 404 };
  }
}

createServer(async (req, res) => {
  const { file, status } = await resolve(req.url || "/");
  try {
    const buf = await readFile(file);
    res.writeHead(status, {
      "content-type": TYPES[extname(file)] || "application/octet-stream",
    });
    res.end(buf);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found");
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`本地预览：http://127.0.0.1:${PORT}`);
});
