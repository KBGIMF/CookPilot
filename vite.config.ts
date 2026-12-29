import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      workbox: {
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
      },
      manifest: {
        name: 'CookPilot 做饭导航',
        short_name: 'CookPilot',
        description: '多道菜排程与实时烹饪导航',
        lang: 'zh-CN',
        display: 'standalone',
        background_color: '#f8f8f3',
        theme_color: '#17634e',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
          ...[192, 512].map((width) => ({
            src: 'icon-' + width + '.png',
            sizes: width + 'x' + width,
            type: 'image/png',
          })),
        ],
      },
    }),
  ],
})
