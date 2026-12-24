import vscode from 'vitest-plugin-vscode'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vscode()],
  test: {
    name: 'integration',
    include: ['src/extension.integration.test.ts'],
    testTimeout: 120_000,
    hookTimeout: 120_000
  }
})
