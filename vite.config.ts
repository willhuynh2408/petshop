import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  plugins: [reactRouter()],
  environments: { ssr: { build: { rollupOptions: { input: "./server/app.ts" } } } },
  // The server is shipped as one self-contained folder, without node_modules.
  // PGlite is only for local development, so it stays outside.
  ssr: command === "build" ? { noExternal: true, external: ["@electric-sql/pglite", "pg-native"] } : undefined,
}));
