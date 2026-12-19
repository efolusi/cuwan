import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  // tsconfig has `jsx: preserve` for Next; the tests render components, so they need JSX compiled.
  esbuild: { jsx: 'automatic' },
  // The command line checkout (CI: cuwan-cli; locally: .scratch) is read by the tests, never run as tests.
  test: { environment: 'node', exclude: ['**/node_modules/**', '.scratch/**', 'cuwan-cli/**'] },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
