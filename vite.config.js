import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    'process.env': {}  // Only expose specific env vars you need
  },
  plugins: [react()],
  build: {
    sourcemap: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    }
  },
  server: {
    sourcemapIgnoreList: false,
  },
  css: {
    devSourcemap: true
  },
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, 'src') },
    ],
  },
  optimizeDeps: {
    exclude: ['installHook.js']
  }
})
