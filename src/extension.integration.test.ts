import { runTests } from '@vscode/test-electron'
import * as path from 'node:path'
import { Writable } from 'node:stream'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const silentOutput = new Writable({
  write(_chunk, _encoding, callback): void {
    callback()
  }
})

it('runs the integration tests in the VS Code extension host', async (): Promise<void> => {
  expect(
    await runTests({
      extensionDevelopmentPath: root,
      stdout: silentOutput,
      stderr: silentOutput,
      extensionTestsPath: path.join(
        root,
        '.test-dist/src/extension.integration-host.js'
      )
    })
  ).toBe(0)
}, 120_000)
