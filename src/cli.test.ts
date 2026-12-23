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
  it.skipIf(process.platform === 'win32')(
    'runs the built CLI directly',
    (): void => {
      const result = spawnSync(cliPath, ['--help'], { encoding: 'utf8' })

      expect(result.error).toBeUndefined()
      expect(result.status).toBe(0)
      expect(result.stdout).toContain('help [topic]')
    }
  )

  it('prints the complete machine instructions object', (): void => {
    const result = runCli('help', 'machine-instructions')

    expect(result.status).toBe(0)
    expect(result.stdout).toBe(`${format(instructions)}\n`)
    expect(result.stderr).toBe('')
  })

  it.each(['--markdown', '-m'])(
    'prints machine instructions as a Markdown table with %s',
    (option): void => {
      const result = runCli('help', option, 'machine-instructions')

      expect(result.status).toBe(0)
      expect(result.stdout).toContain('| Befehl | Opcode |')
      expect(result.stdout).toContain('| ------ | ------ |')
      expect(result.stdout).toContain('| LOAD   | 20     |')
      for (const [name, opcode] of Object.entries(instructions)) {
        expect(result.stdout).toMatch(
          new RegExp(`\\|\\s*${name.toUpperCase()}\\s*\\|\\s*${opcode}\\s*\\|`)
        )
      }
      expect(result.stderr).toBe('')
    }
  )

  it.each(['--json', '-j'])(
    'prints machine instructions as JSON with %s',
    (option): void => {
      const result = runCli('help', option, 'machine-instructions')

      expect(result.status).toBe(0)
      expect(JSON.parse(result.stdout)).toEqual(instructions)
      expect(result.stderr).toBe('')
    }
  )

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
    { args: ['help', 'machine-instructions', 'extra'] },
    { args: ['help', '--markdown', '--json', 'machine-instructions'] }
  ])('rejects invalid arguments $args', ({ args }): void => {
    const result = runCli(...args)

    expect(result.status).not.toBe(0)
    expect(result.stderr).not.toBe('')
  })

  it('explains that output formats cannot be combined', (): void => {
    const result = runCli(
      'help',
      '--markdown',
      '--json',
      'machine-instructions'
    )

    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain(
      'Die Optionen --markdown und --json können nicht gemeinsam verwendet werden.'
    )
  })
})
