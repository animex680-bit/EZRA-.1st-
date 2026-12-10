import { defineConfig } from "vite"
import { resolve } from "path"
import { pathToFileURL } from "url"
import { velozHtml } from "./build/markup.js"

// Two independent bundles. Nothing from desktop/ is reachable from mobile/
// and vice versa, so a phone never downloads, parses or executes the
// desktop scene code. The only shared code is what each entry imports
// explicitly from shared/.
// Loaded through a file:// URL with a cache-buster so edits to the config
// are picked up on every build without Vite trying to bundle the path.
const SITE_URL = pathToFileURL(resolve(__dirname, "site.config.js")).href
const loadSite = async () =>
  (await import(/* @vite-ignore */ SITE_URL + "?t=" + Date.now())).default

export default defineConfig({
  root: ".",
  plugins: [velozHtml(loadSite)],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2020",
    cssCodeSplit: true,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        d: resolve(__dirname, "desktop/index.html"),
        m: resolve(__dirname, "mobile/index.html")
      },
      output: {
        // Keep the two builds in separate folders so nothing is accidentally
        // shared at the chunk level between them.
        entryFileNames: "a/[name]-[hash].js",
        chunkFileNames: "a/[name]-[hash].js",
        assetFileNames: "a/[name]-[hash][extname]"
      }
    }
  },
  server: { port: 5178, host: true }
})
