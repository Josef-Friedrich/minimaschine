import { mkdtempSync, rmSync } from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'
import { Writable } from 'node:stream'

import vscode from 'vitest-plugin-vscode'
import { defineConfig } from 'vitest/config'

const profile = mkdtempSync(path.join(os.tmpdir(), 'minimaschine-vscode-test-'))
const silentOutput = new Writable({
  write(_chunk, _encoding, callback): void {
    callback()
  }
})
process.once('exit', (): void => {
  rmSync(profile, { recursive: true, force: true })
})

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
        plugins: [
          vscode({
            reuseMachineInstall: true,
            launchArgs: [
              `--user-data-dir=${path.join(profile, 'user-data')}`,
              `--extensions-dir=${path.join(profile, 'extensions')}`,
              '--disable-extensions',
              '--remote-debugging-port=0',
              '--log',
              'off'
            ],
            extensionTestsEnv: {
              MINIMASCHINE_TEST_PROFILE: profile
            },
            stdout: silentOutput,
            stderr: silentOutput
          })
        ],
        test: {
          name: 'integration',
          include: ['src/extension.integration.test.ts'],
          maxWorkers: 1,
          testTimeout: 120_000,
          hookTimeout: 120_000
        }
      }
    ]
  }
})
