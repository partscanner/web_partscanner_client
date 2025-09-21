import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Bundle analyzer - only when ANALYZE=true
    ...(process.env.ANALYZE === 'true' ? [
      visualizer({
        filename: 'dist/stats.html',
        open: true,
        gzipSize: true,
        brotliSize: true,
      })
    ] : [])
  ],

  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      }
    }
  },

  build: {
    // Source maps configuration
    sourcemap: process.env.NODE_ENV === 'production' ? false : true,

    rollupOptions: {
      output: {
        // Vendor chunk splitting for better caching
        manualChunks: {
          // React core
          'react-vendor': ['react', 'react-dom'],

          // i18n
          'i18n': ['react-i18next', 'i18next'],

          // Testing/dev libraries (only included when imported)
          'testing': ['@axe-core/react', 'jest-axe'],

          // Icons
          'icons': ['lucide-react'],
        }
      }
    },

    // Production optimizations
    minify: 'terser',
    target: 'es2020',

    // Chunk size warning threshold
    chunkSizeWarningLimit: 1000,
  },

  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['react', 'react-dom']
  },
})
