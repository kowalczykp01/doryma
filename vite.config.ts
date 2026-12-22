/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'favicon.ico', 'favicon-32x32.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'DoRyma',
        short_name: 'DoRyma',
        description: 'Kolorowanie rymów wielokrotnych w polskich tekstach rapowych',
        lang: 'pl',
        theme_color: '#121214',
        background_color: '#121214',
        display: 'standalone',
        // PNG for browsers and launchers without SVG icon support; maskable has no rounded corners (the OS masks it).
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'node' },
});
