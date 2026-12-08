import { resolve } from 'node:path'
import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

function copyThemeCss() {
  return {
    name: 'copy-theme-css',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist')
      mkdirSync(distDir, { recursive: true })
      copyFileSync(resolve(__dirname, 'src/styles/theme.css'), resolve(distDir, 'theme.css'))
      copyFileSync(resolve(__dirname, 'src/styles/tokens.css'), resolve(distDir, 'tokens.css'))
      copyFileSync(resolve(__dirname, 'src/styles/base.css'), resolve(distDir, 'base.css'))
    },
  }
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: resolve(__dirname, 'tsconfig.build.json'),
      insertTypesEntry: true,
      rollupTypes: false,
    }),
    copyThemeCss(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: [
        'vue',
        'reka-ui',
        'lucide-vue-next',
        '@tanstack/vue-table',
        '@internationalized/date',
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
      ],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
})
