import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { target: 'es2022', cssCodeSplit: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 700, rollupOptions: { output: { manualChunks: id => id.includes('node_modules/three') ? 'three' : undefined } } } });
