import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Exclude unoptimized raw uploads from dist/ so Cloudflare Pages only
      // deploys the lightweight pre-processed assets in /assets/optimized/.
      {
        name: 'prune-unoptimized-dist-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const rawAistudioDir = path.resolve(distDir, 'assets/aistudio');
          const rawSrcAssetsDir = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(rawAistudioDir)) {
            fs.rmSync(rawAistudioDir, {recursive: true, force: true});
          }
          if (fs.existsSync(rawSrcAssetsDir)) {
            fs.rmSync(rawSrcAssetsDir, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
