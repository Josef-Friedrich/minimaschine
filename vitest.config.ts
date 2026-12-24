import { defineConfig } from 'vitest/config'

import integrationNg from './vitest.integration-ng.js'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts'],
          exclude: ['src/**/*.integration.test.ts']
        }
      },
      {
        test: {
          name: 'integration',
          include: ['src/**/*.integration.test.ts']
        }
      },
      ...(process.env.VITEST_VSCODE ? [integrationNg] : [])
    ]
  }
})
