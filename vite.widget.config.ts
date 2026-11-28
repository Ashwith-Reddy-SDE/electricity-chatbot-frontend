import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

function demoPagePlugin(): Plugin {
  return {
    name: 'demo-page',
    generateBundle() {
      const apiUrl = process.env.VITE_API_URL ?? '';
      const brand = (process.env.VITE_BRAND_NAME ?? '').trim();
      const heading = brand || 'Energy Chat Widget';
      this.emitFile({
        type: 'asset',
        fileName: 'index.html',
        source: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading} – Chat Widget Demo</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #f0f4f8;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
    }
    .logo { width: 56px; height: 56px; background: #1e40af; border-radius: 14px;
            display: flex; align-items: center; justify-content: center;
            margin: 0 auto 20px; font-size: 28px; }
    h1 { color: #1e3a8a; font-size: 1.75rem; margin-bottom: 12px; }
    p { color: #475569; max-width: 480px; line-height: 1.6; font-size: 1rem; }
  </style>
</head>
<body>
  <div class="logo">⚡</div>
  <h1>${heading}</h1>
  <p>Chat widget demo — click the button in the bottom-right corner to get started.</p>
  <script src="./widget.js" data-api-url="${apiUrl}"${brand ? ` data-brand-name="${brand}"` : ''}></script>
</body>
</html>`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), demoPagePlugin()],
  build: {
    outDir: 'dist-widget',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/widget.tsx'),
      name: 'EnergyChatWidget',
      fileName: () => 'widget.js',
      formats: ['iife'],
    },
    rollupOptions: {
      external: [],
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
});
