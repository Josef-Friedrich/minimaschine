import vscode from 'vitest-plugin-vscode'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vscode()],
  test: {
    name: 'integration-ng',
    include: ['src/extension.integration-ng.tests.ts'],
    testTimeout: 120_000,
    hookTimeout: 120_000
  }
})
