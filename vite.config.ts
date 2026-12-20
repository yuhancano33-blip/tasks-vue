import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  // Relative paths so the build works under /tasks-vue/ on GitHub Pages.
  base: './',
  test: {
    environment: 'jsdom',
    globals: false
  }
})
