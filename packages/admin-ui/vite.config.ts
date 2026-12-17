import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

const require = createRequire(import.meta.url)

function copyThemeCss() {
  return {
    name: 'copy-theme-css',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist')
      const filesDir = resolve(distDir, 'files')
      mkdirSync(filesDir, { recursive: true })
      copyFileSync(resolve(__dirname, 'src/styles/theme.css'), resolve(distDir, 'theme.css'))
      copyFileSync(resolve(__dirname, 'src/styles/tokens.css'), resolve(distDir, 'tokens.css'))
      copyFileSync(resolve(__dirname, 'src/styles/base.css'), resolve(distDir, 'base.css'))

      const interCssPath = require.resolve('@fontsource-variable/inter/index.css')
      const interFilesDir = resolve(dirname(interCssPath), 'files')
      const fontsCss = readFileSync(interCssPath, 'utf8').replaceAll("'Inter Variable'", "'Inter'")
      writeFileSync(resolve(distDir, 'fonts.css'), fontsCss)
      for (const file of readdirSync(interFilesDir)) {
        if (file.endsWith('-wght-normal.woff2')) {
          copyFileSync(resolve(interFilesDir, file), resolve(filesDir, file))
        }
      }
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
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        layouts: resolve(__dirname, 'src/layouts/index.ts'),
        charts: resolve(__dirname, 'src/components/charts/index.ts'),
        'media-library': resolve(__dirname, 'src/features/media-library/index.ts'),
        installer: resolve(__dirname, 'src/features/installer/index.ts'),
        commerce: resolve(__dirname, 'src/features/commerce/index.ts'),
        'layout-builder': resolve(__dirname, 'src/features/layout-builder/index.ts'),
        communication: resolve(__dirname, 'src/features/communication/index.ts'),
        workflows: resolve(__dirname, 'src/features/workflows/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [
        'vue',
        'reka-ui',
        '@lucide/vue',
        /^@unovis\//,
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
      ],
    },
    sourcemap: false,
    emptyOutDir: true,
  },
})
