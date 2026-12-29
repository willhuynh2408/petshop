// Serves build/client the way a static host does: /cho gives cho/index.html,
// unknown paths give __spa-fallback.html with status 404.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../build/client", import.meta.url));
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json",
};

if (!existsSync(root)) {
  console.error("build/client is missing. Run `npm run build` first.");
  process.exit(1);
}

const isFile = (p) => existsSync(p) && statSync(p).isFile();

createServer((req, res) => {
  let path;
  try {
    path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (path !== root && !path.startsWith(root + sep)) {
    res.writeHead(403).end();
    return;
  }
  const hit = [path, join(path, "index.html")].find(isFile);
  const file = hit ?? (extname(path) ? null : join(root, "__spa-fallback.html"));
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(hit ? 200 : 404, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "Cache-Control": path.includes(`${sep}assets${sep}`) ? "public, max-age=31536000, immutable" : "no-cache",
  });
  createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
