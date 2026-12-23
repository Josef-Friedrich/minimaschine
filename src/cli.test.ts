import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { format } from 'node:util'

import { describe, expect, it } from 'vitest'

import { instructions } from './minimaschine/cpu-constants.js'

const cliPath = fileURLToPath(new URL('../dist/src/cli.js', import.meta.url))

function runCli(...args: string[]) {
  const result = spawnSync(process.execPath, [cliPath, ...args], {
    encoding: 'utf8',
    env: { ...process.env, FORCE_COLOR: '0', NODE_DISABLE_COLORS: '1' }
  })

  expect(result.error).toBeUndefined()
  return result
}

describe('minimaschine CLI', (): void => {
  it('prints the complete machine instructions object', (): void => {
    const result = runCli('help', 'machine-instructions')

    expect(result.status).toBe(0)
    expect(result.stdout).toBe(`${format(instructions)}\n`)
    expect(result.stderr).toBe('')
  })

  it.each([{ args: [] }, { args: ['help'] }, { args: ['--help'] }])(
    'shows help for arguments $args',
    ({ args }): void => {
      const result = runCli(...args)

      expect(result.status).toBe(0)
      expect(result.stdout).toContain('help [topic]')
      expect(result.stderr).toBe('')
    }
  )

  it.each([
    { args: ['unknown'] },
    { args: ['help', 'unknown'] },
    { args: ['help', 'machine-instructions', 'extra'] }
  ])('rejects invalid arguments $args', ({ args }): void => {
    const result = runCli(...args)

    expect(result.status).not.toBe(0)
    expect(result.stderr).not.toBe('')
  })
})
