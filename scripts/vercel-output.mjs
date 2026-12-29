// Packs the build the way Vercel expects it: https://vercel.com/docs/build-output-api
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}/.vercel/output`;
const fn = `${out}/functions/index.func`;
const json = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2));

rmSync(out, { recursive: true, force: true });
mkdirSync(fn, { recursive: true });
cpSync(`${root}/build/client`, `${out}/static`, { recursive: true });
cpSync(`${root}/build/server`, fn, { recursive: true });

json(`${fn}/package.json`, { type: "module" });
json(`${fn}/.vc-config.json`, {
  runtime: "nodejs24.x", handler: "index.js", launcherType: "Nodejs", shouldAddHelpers: false, supportsResponseStreaming: true,
  regions: ["sin1"], // Singapore: closest to Vietnam, and next to the database
  maxDuration: 30,
});
json(`${out}/config.json`, {
  version: 3,
  routes: [
    { src: "/assets/(.*)", headers: { "Cache-Control": "public, max-age=31536000, immutable" }, continue: true },
    { handle: "filesystem" },
    { src: "/(.*)", dest: "/index" },
  ],
});
console.log("Packed for Vercel in .vercel/output");
