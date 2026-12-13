import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

const base = process.env.BASE || '/flexipayroll/'
const root = import.meta.dirname

export default defineConfig({
  base,
  server: { host: true },
  resolve: {
    alias: {
      '@': resolve(root, 'src'),
      '@lib': resolve(root, 'src/lib'),
      '@components': resolve(root, 'src/components'),
      '@styles': resolve(root, 'src/styles.sass'),
    },
  },
  css: {
    preprocessorOptions: {
      sass: {
        silenceDeprecations: ['if-function'],
      },
      scss: {
        includePaths: ['node_modules'],
      },
    },
  },
  plugins: [
    svelte({
      compilerOptions: {
        runes: true,
        warningFilter: warning => warning.code !== 'css_unused_selector',
      },
    }),
  ],
})
