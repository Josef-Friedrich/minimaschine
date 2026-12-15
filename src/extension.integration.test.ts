import { runTests } from '@vscode/test-electron'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

it('führt die Integrationstests im VS-Code-Erweiterungshost aus', async (): Promise<void> => {
  expect(
    await runTests({
      extensionDevelopmentPath: root,
      extensionTestsPath: path.join(
        root,
        '.test-dist/src/extension.integration-host.js'
      )
    })
  ).toBe(0)
}, 120_000)
