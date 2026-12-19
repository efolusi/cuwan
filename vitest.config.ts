import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  // tsconfig has `jsx: preserve` for Next; the tests render components, so they need JSX compiled.
  esbuild: { jsx: 'automatic' },
  test: { environment: 'node' },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
