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
      const distDir = resolve(import.meta.dirname, 'dist')
      const filesDir = resolve(distDir, 'files')
      mkdirSync(filesDir, { recursive: true })
      copyFileSync(
        resolve(import.meta.dirname, 'src/styles/theme.css'),
        resolve(distDir, 'theme.css'),
      )
      copyFileSync(
        resolve(import.meta.dirname, 'src/styles/tokens.css'),
        resolve(distDir, 'tokens.css'),
      )
      copyFileSync(
        resolve(import.meta.dirname, 'src/styles/base.css'),
        resolve(distDir, 'base.css'),
      )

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
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.build.json'),
      insertTypesEntry: true,
      rollupTypes: false,
    }),
    copyThemeCss(),
  ],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        layouts: resolve(import.meta.dirname, 'src/layouts/index.ts'),
        charts: resolve(import.meta.dirname, 'src/components/charts/index.ts'),
        'data-table': resolve(import.meta.dirname, 'src/components/admin/data-table/index.ts'),
        'media-library': resolve(import.meta.dirname, 'src/features/media-library/index.ts'),
        installer: resolve(import.meta.dirname, 'src/features/installer/index.ts'),
        commerce: resolve(import.meta.dirname, 'src/features/commerce/index.ts'),
        content: resolve(import.meta.dirname, 'src/features/content/index.ts'),
        'layout-builder': resolve(import.meta.dirname, 'src/features/layout-builder/index.ts'),
        communication: resolve(import.meta.dirname, 'src/features/communication/index.ts'),
        workflows: resolve(import.meta.dirname, 'src/features/workflows/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ['vue', 'reka-ui', '@lucide/vue', /^@unovis\//, 'tailwind-variants'],
    },
    sourcemap: false,
    emptyOutDir: true,
  },
})
