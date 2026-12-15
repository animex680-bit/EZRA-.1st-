import { defineConfig } from "vite";
import { renderBody, esc } from "./build/html.mjs";
import site from "./site.config.js";

/* The page is rendered to static HTML at build time from site.config.js, so
   first paint needs no JavaScript at all. */
const markup = () => ({
  name: "veloz-markup",
  enforce: "pre",
  async transformIndexHtml(html){
    const body = await renderBody(site);
    return html
      .replace(/<!--APP-->/, body)
      .replace(/\{\{title\}\}/g, esc(`${site.business.name} — ${site.business.tagline}`))
      .replace(/\{\{desc\}\}/g, esc(site.pricing.body))
      .replace(/\{\{name\}\}/g, esc(site.business.name));
  },
});

export default defineConfig({
  plugins: [markup()],
  build: {
    target: "es2020",
    cssCodeSplit: false,
    assetsInlineLimit: 1024,
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        // three.js lands in its own chunk so it is only fetched when the
        // corridor section comes within range
        manualChunks(id){ if (id.includes("node_modules/three")) return "three"; },
        entryFileNames: "s/[name].[hash].js",
        chunkFileNames: "s/[name].[hash].js",
        assetFileNames: "s/[name].[hash][extname]",
      },
    },
  },
  server: { host: true, port: 5180 },
  preview: { host: true, port: 4180 },
});
