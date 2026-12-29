import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // relative Pfade: läuft auch unter name.github.io/<repo>/
  build: { target: 'es2020' },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,png}'] },
      manifest: {
        name: 'Spieß Imperium', short_name: 'Spieß', lang: 'de',
        description: 'Vom klapprigen Imbisswagen zum Dönerkönig',
        display: 'standalone', orientation: 'portrait',
        background_color: '#3b1a12', theme_color: '#3b1a12',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
