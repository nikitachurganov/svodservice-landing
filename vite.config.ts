import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isPreview, isSsrBuild }) => ({
  // Preview должен проверять существование HTML, как nginx после публикации.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react({ jsxImportSource: '/src/typography' }), tailwindcss()],
  build: { manifest: !isSsrBuild },
  // Пререндер (scripts/prerender.mjs): antd и прочее вшиваются в серверный бандл целиком
  ssr: {
    noExternal: true,
  },
  server: {
    port: 3000,
    // ИИ-демо в dev ходит в бой, как и на проде через nginx
    proxy: {
      '/api/public/demo': {
        target: 'https://surveys.svodservice.ru',
        changeOrigin: true,
      },
      // Прайс тарифов (src/lib/plans.ts)
      '/api/billing/plans': {
        target: 'https://surveys.svodservice.ru',
        changeOrigin: true,
      },
    },
  },
}));
