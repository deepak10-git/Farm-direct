import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'manifest.json'],
      manifest: {
        name: 'FarmDirect - Farmer-to-Buyer Marketplace',
        short_name: 'FarmDirect',
        description: 'Direct crop trading, mandi reference prices, and negotiation for Indian farmers and buyers.',
        theme_color: '#166534',
        background_color: '#F8FAF5',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/favicon.svg',
            sizes: '192x192 512x512',
            type: 'image/svg+xml'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}']
      }
    })
  ],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-charts': ['recharts'],
          'vendor-leaflet': ['leaflet', 'react-leaflet'],
          'vendor-ui': ['lucide-react', 'react-hot-toast', 'i18next', 'react-i18next']
        }
      }
    }
  },
  server: {
    port: 3000,
    host: true
  }
});
