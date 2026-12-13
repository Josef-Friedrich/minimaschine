import { runTests } from '@vscode/test-electron'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'

const directory = path.dirname(fileURLToPath(import.meta.url))

await runTests({
  extensionDevelopmentPath: path.resolve(directory, '../..'),
  extensionTestsPath: path.resolve(directory, 'integration.js')
})
