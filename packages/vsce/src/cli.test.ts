import { spawnSync, type SpawnSyncReturns } from 'node:child_process'
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { format } from 'node:util'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { operandName } from './cli.js'
import {
  documentedAssemblyInstructions,
  instructionGroups
} from './minimaschine/assembly-instructions.js'
import {
  illegalOpcode,
  machineInstructions
} from './minimaschine/machine-instructions.js'

const instructions = {
  ...Object.fromEntries(
    Object.entries(machineInstructions).map(([name, { opcode }]) => [
      name,
      opcode
    ])
  ),
  ill: illegalOpcode
}

const cliPath = fileURLToPath(new URL('../dist/cli.js', import.meta.url))

function runCli(...args: string[]): SpawnSyncReturns<string> {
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

  it.skipIf(process.platform === 'win32')(
    'runs the built CLI through an npm-style symlink',
    (): void => {
      const directory = mkdtempSync(join(tmpdir(), 'minimaschine-cli-bin-'))
      const commandPath = join(directory, 'minimaschine')
      try {
        symlinkSync(cliPath, commandPath)
        const result = spawnSync(commandPath, ['--help'], {
          encoding: 'utf8'
        })

        expect(result.error).toBeUndefined()
        expect(result.status).toBe(0)
        expect(result.stdout).toContain('help [topic]')
      } finally {
        rmSync(directory, { recursive: true, force: true })
      }
    }
  )

  it('prints the complete machine instructions object', (): void => {
    const result = runCli('help', 'machine-instructions')

    expect(result.status).toBe(0)
    expect(result.stdout).toBe(`${format(instructions)}\n`)
    expect(result.stderr).toBe('')
  })

  describe('minimaschine run', (): void => {
    let directory: string

    beforeAll((): void => {
      directory = mkdtempSync(join(tmpdir(), 'minimaschine-cli-'))
      const fixtures: Record<string, string> = {
        'program.MIA':
          'LOADI 7\nADDI 5\nSTORE wert\nLOAD wert\nHALT\nwert: WORD 0\n',
        'program.mis': 'PROGRAM Demo; VAR a; BEGIN a := 7 + 5; END Demo.',
        'program.pseudo':
          'programm Demo\nvar a: GANZZAHL\na = 7 + 5\nendeprogramm\n',
        'extended.mia': 'LOADI 7\nPUSH\nPOP\nHALT\n',
        'extended.mis':
          'PROGRAM Demo; VAR a; PROCEDURE Inc(x); BEGIN a := x + 1; END Inc; BEGIN Inc(7); END Demo.',
        'extended.pseudo':
          'programm Demo\nvar res: GANZZAHL\nmethode Wert(n: GANZZAHL) -> GANZZAHL\nreturn n + 1\nendemethode\nres = Wert(7)\nendeprogramm\n',
        'invalid.mia': 'HALT\nQUATSCH\n',
        'invalid.mis': 'PROGRAM Demo; BEGIN missing := 1; END Demo.',
        'invalid.pseudo': 'programm Demo\nmissing = 1\nendeprogramm\n',
        'division.mia': 'LOADI 7\nDIVI 0\nLOADI 42\nHALT\n',
        'illegal.mia': 'WORD 255\nHALT\n',
        'loop.mia': 'Start: JMP Start\n',
        'program.txt': 'HALT\n'
      }
      for (const [name, source] of Object.entries(fixtures)) {
        writeFileSync(join(directory, name), source)
      }
    })

    afterAll((): void => {
      rmSync(directory, { recursive: true, force: true })
    })

    it('executes assembly and prints one state per completed instruction', (): void => {
      const result = runCli('run', join(directory, 'program.MIA'))
      expect(result.status).toBe(0)
      expect(result.stderr).toBe('')
      const lines = result.stdout.trim().split('\n')
      expect(lines).toHaveLength(5)
      expect(lines[0]).toContain('Befehl=LOADI 7 AC=7')
      expect(lines[1]).toContain('Befehl=ADDI 5 AC=12')
      expect(lines[3]).toMatch(/Befehl=LOAD \d+ AC=12/)
      expect(lines[4]).toContain('Befehl=HALT')
      expect(result.stdout).not.toContain('fetch_operator')
    })

    it.each(['program.mis', 'program.pseudo'])(
      'translates and executes %s',
      (name): void => {
        const result = runCli('run', join(directory, name))
        expect(result.status).toBe(0)
        expect(result.stderr).toBe('')
        expect(result.stdout).toContain('AC=12')
        expect(result.stdout).toContain('Befehl=HALT')
      }
    )

    it('prints every microstep instead of only completed instructions', (): void => {
      const result = runCli(
        'run',
        join(directory, 'program.MIA'),
        '--microstep'
      )
      expect(result.status).toBe(0)
      expect(result.stderr).toBe('')
      const lines = result.stdout.trim().split('\n')
      expect(
        lines.filter((line) => line.startsWith('fetch_operator '))
      ).toHaveLength(5)
      expect(lines.filter((line) => line.startsWith('complete '))).toHaveLength(
        5
      )
      expect(lines.length).toBeGreaterThan(5)
      expect(result.stdout).toContain('decode ')
      expect(result.stdout).toContain('Datenbus=')
      expect(result.stdout).toContain('ALU=')
      expect(lines.at(-1)).toContain('Befehl=HALT')
    })

    it.each([
      ['extended.mia', 7],
      ['extended.mis', 8],
      ['extended.pseudo', 8]
    ])(
      'runs extended instructions and translations in %s',
      (name, value): void => {
        const result = runCli('run', join(directory, name), '--extended')
        expect(result.status).toBe(0)
        expect(result.stderr).toBe('')
        expect(result.stdout).toContain('Befehl=HALT')
        expect(result.stdout).toMatch(/Befehl=(PUSH|JSR)/)
        expect(result.stdout).toContain(`AC=${value}`)
      }
    )

    it.each(['extended.mia', 'extended.mis', 'extended.pseudo'])(
      'rejects extended features in %s in the default mode',
      (name): void => {
        const result = runCli('run', join(directory, name))
        expect(result.status).not.toBe(0)
        expect(result.stdout).toBe('')
        expect(result.stderr).not.toBe('')
      }
    )

    it.each([
      ['invalid.mia', 'Kein gültiger Befehl'],
      ['invalid.mis', 'missing'],
      ['invalid.pseudo', 'missing']
    ])('reports errors without executing %s', (name, message): void => {
      const result = runCli('run', join(directory, name))
      expect(result.status).not.toBe(0)
      expect(result.stdout).toBe('')
      expect(result.stderr).toContain(message)
      expect(result.stderr).toContain(name)
      expect(result.stderr).toMatch(/:\d+:\d+:/)
    })

    it.each([
      ['program.txt', 'Unterstützte Dateiendungen'],
      ['missing.mia', 'ENOENT']
    ])('reports invalid input %s', (name, message): void => {
      const result = runCli('run', join(directory, name))
      expect(result.status).not.toBe(0)
      expect(result.stdout).toBe('')
      expect(result.stderr).toContain(message)
    })

    it('stops after the first CPU runtime error', (): void => {
      const result = runCli('run', join(directory, 'division.mia'))
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain('Division durch 0')
      expect(result.stdout).toContain('Befehl=DIVI 0')
      expect(result.stdout).not.toContain('Befehl=LOADI 42')
      expect(result.stdout).not.toContain('Befehl=HALT')
    })

    it('reports illegal machine instructions', (): void => {
      const result = runCli('run', join(directory, 'illegal.mia'))
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain('Illegaler Befehlscode')
      expect(result.stdout).not.toContain('Befehl=HALT')
    })

    it('stops a nonterminating program at the execution time limit', (): void => {
      const start = Date.now()
      const result = spawnSync(
        process.execPath,
        [cliPath, 'run', join(directory, 'loop.mia')],
        {
          encoding: 'utf8',
          stdio: ['ignore', 'ignore', 'pipe'],
          timeout: 15000
        }
      )
      expect(result.error).toBeUndefined()
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain(
        'Programmabbruch wegen Zeitüberschreitung'
      )
      expect(Date.now() - start).toBeGreaterThanOrEqual(1000)
    }, 20000)

    it('requires a file path and confines execution options to run', (): void => {
      expect(runCli('run').status).not.toBe(0)
      expect(
        runCli('help', 'machine-instructions', '--microstep').status
      ).not.toBe(0)
      expect(
        runCli('help', 'machine-instructions', '--extended').status
      ).not.toBe(0)
    })
  })

  it.each(['--markdown', '-m'])(
    'prints machine instructions as a Markdown table with %s',
    (option): void => {
      const result = runCli('help', option, 'machine-instructions')

      expect(result.status).toBe(0)
      expect(result.stdout).toContain('| Befehl | Opcode |')
      expect(result.stdout).toContain('| ------ | ------ |')
      expect(result.stdout).toContain('| load   | 20     |')
      for (const [name, opcode] of Object.entries(instructions)) {
        expect(result.stdout).toMatch(
          new RegExp(`\\|\\s*${name}\\s*\\|\\s*${opcode}\\s*\\|`)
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

  it.each([
    { args: [], english: false },
    { args: ['--de'], english: false },
    { args: ['--en'], english: true },
    { args: ['--en', '--markdown'], english: true },
    { args: ['-m'], english: false }
  ])(
    'prints all assembly instructions grouped as Markdown for $args',
    ({ args, english }): void => {
      const result = runCli('help', 'assembly-instructions', ...args)

      expect(result.status).toBe(0)
      expect(result.stderr).toBe('')
      const sections = result.stdout.trim().split('\n\n')
      expect(sections).toHaveLength(Object.keys(instructionGroups).length * 2)

      Object.entries(instructionGroups).forEach(([id, group], index) => {
        expect(sections[index * 2]).toBe(
          `#### ${english ? group.name : group.nameDe}`
        )
        const rows = sections[index * 2 + 1].split('\n').map((row) =>
          row
            .split('|')
            .slice(1, -1)
            .map((cell) => cell.trim())
        )
        expect(rows[0]).toEqual(
          english ? ['Instruction', 'Description'] : ['Befehl', 'Bedeutung']
        )
        expect(rows[1]).toEqual([
          expect.stringMatching(/^-+$/),
          expect.stringMatching(/^-+$/)
        ])
        expect(rows.slice(2)).toEqual(
          Object.values(documentedAssemblyInstructions)
            .filter((instruction) => instruction.group === id)
            .map((instruction) => {
              const operand = operandName(
                instruction.operand,
                english ? 'en' : 'de'
              )
              return [
                `\`${instruction.name}${operand ? ` ${operand}` : ''}\``,
                english ? instruction.description : instruction.descriptionDe
              ]
            })
        )
      })
    }
  )

  it.each([
    { args: ['--json'], english: false },
    { args: ['--de', '-j'], english: false },
    { args: ['--en', '--json'], english: true }
  ])(
    'prints grouped assembly instructions as localized JSON for $args',
    ({ args, english }): void => {
      const result = runCli('help', ...args, 'assembly-instructions')

      expect(result.status).toBe(0)
      expect(result.stderr).toBe('')
      expect(JSON.parse(result.stdout)).toEqual(
        Object.entries(instructionGroups).map(([id, group]) => ({
          name: english ? group.name : group.nameDe,
          instructions: Object.values(documentedAssemblyInstructions)
            .filter((instruction) => instruction.group === id)
            .map((instruction) => {
              const operand = operandName(
                instruction.operand,
                english ? 'en' : 'de'
              )
              return {
                name: instruction.name,
                ...(operand && { operand }),
                description: english
                  ? instruction.description
                  : instruction.descriptionDe
              }
            })
        }))
      )
    }
  )

  it.each([
    {
      args: ['help', 'assembly-instructions', '--de', '--en'],
      message:
        'Die Optionen --de und --en können nicht gemeinsam verwendet werden.'
    },
    {
      args: ['help', 'machine-instructions', '--en'],
      message:
        'Die Optionen --de und --en gelten nur für assembly-instructions.'
    },
    {
      args: ['--de'],
      message:
        'Die Optionen --de und --en gelten nur für assembly-instructions.'
    },
    {
      args: ['help', 'assembly-instructions', '--markdown', '--json'],
      message:
        'Die Optionen --markdown und --json können nicht gemeinsam verwendet werden.'
    }
  ])('rejects invalid assembly options $args', ({ args, message }): void => {
    const result = runCli(...args)

    expect(result.status).not.toBe(0)
    expect(result.stdout).toBe('')
    expect(result.stderr).toContain(message)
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
