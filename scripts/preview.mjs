// Runs the production build on this computer: files from build/client, pages from build/server.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../build/client", import.meta.url));
const app = new URL("../build/server/index.js", import.meta.url);
const port = Number(process.env.PORT ?? 4173);
const types = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff" };

if (!existsSync(app)) {
  console.error("The build is missing. Run `npm run build` first.");
  process.exit(1);
}
process.env.NODE_ENV ??= "production";
const { default: serve } = await import(app.href);

createServer((req, res) => {
  let path = "";
  try {
    path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  } catch { /* not a file */ }
  if (path.startsWith(root + sep) && existsSync(path) && statSync(path).isFile()) {
    res.writeHead(200, {
      "Content-Type": types[extname(path)] ?? "application/octet-stream",
      "Cache-Control": path.includes(`${sep}assets${sep}`) ? "public, max-age=31536000, immutable" : "no-cache",
    });
    createReadStream(path).pipe(res);
  } else serve(req, res);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
