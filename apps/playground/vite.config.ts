import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/reka-ui/') || id.includes('\\reka-ui\\')) return 'vendor-reka'
            if (id.includes('/@lucide/') || id.includes('\\@lucide\\')) return 'vendor-lucide'
            if (
              id.includes('/vue-router/') ||
              id.includes('\\vue-router\\') ||
              id.includes('/@vue/') ||
              id.includes('\\@vue\\')
            ) {
              return 'vendor-vue'
            }
          }
          if (id.includes('packages/admin-ui/dist') || id.includes('packages\\admin-ui\\dist')) {
            return 'flipozo-admin-ui'
          }
          return undefined
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
})
