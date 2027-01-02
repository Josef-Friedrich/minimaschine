import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { parseAssembly } from './assembly-ng.js'
import { Parser, Scanner } from './assembly.js'
import { ErrorManager } from './error-manager.js'
import { Memory } from './memory.js'

describe('parseAssembly', (): void => {
  it('retains all source text and UTF-16 ranges, including trivia and invalid input', (): void => {
    const source = '\tÄ_name$: LOAD 0x2a # 😀\r\n\n? # Fehler\rHALT'
    const result = parseAssembly(source)

    expect(result.tokens.map((token) => token.text).join('')).toBe(source)
    expect(
      result.lines.map((line) => source.slice(line.range.start, line.range.end))
    ).toEqual(['\tÄ_name$: LOAD 0x2a # 😀\r\n', '\n', '? # Fehler\r', 'HALT'])
    for (const token of result.tokens) {
      expect(source.slice(token.range.start, token.range.end)).toBe(token.text)
    }
    let offset = 0
    for (const token of result.tokens) {
      expect(token.range.start).toBe(offset)
      offset = token.range.end
    }
    expect(offset).toBe(source.length)
    expect(result.lines.flatMap((line) => line.tokens)).toEqual(result.tokens)
    const invalid = result.tokens.find((token) => token.text === '?')
    expect(invalid?.range).toEqual({
      start: source.indexOf('?'),
      end: source.indexOf('?') + 1
    })
    expect(result.diagnostics).toContainEqual({
      message: 'Ungültiges Zeichen oder Zahl',
      range: invalid?.range
    })
    expect(result.lines[0].label?.name.text).toBe('Ä_name$')
    expect(result.lines[0].instruction?.mnemonic.text).toBe('LOAD')
    expect(result.lines[0].instruction?.operand?.value?.text).toBe('0x2a')
  })

  it.each([
    ['LOAD 10', 'direct', '10'],
    ['JMP Ziel', 'direct', 'Ziel'],
    ['LOAD (0x10)', 'indirect', '0x10'],
    ['LOAD $-2', 'immediate', '2'],
    ['WORD +7', 'direct', '7'],
    ['LOAD 3(SP)', 'offset', '3'],
    ['LOAD (sp)', 'indirect', 'sp'],
    ['LOAD @2(SP)', 'offsetIndirect', '2'],
    ['LOAD @(SP)', 'offsetIndirect', undefined],
    ['LOAD $4(SP)', 'offsetImmediate', '4']
  ])('recognizes %s as a %s operand', (source, kind, value): void => {
    const result = parseAssembly(source)
    const operand = result.lines[0].instruction?.operand

    expect(result.diagnostics).toEqual([])
    expect(operand?.kind).toBe(kind)
    expect(operand?.value?.text).toBe(value)
    expect(source.slice(operand!.range.start, operand!.range.end)).toBe(
      source.slice(source.indexOf(' ') + 1)
    )
  })

  it('preserves labels, comments, blank lines, and a final empty line', (): void => {
    const source = '# Kopf\nStart: # Marke\n  HALT\n'
    const result = parseAssembly(source)

    expect(result.diagnostics).toEqual([])
    expect(result.lines).toHaveLength(4)
    expect(result.lines[1].label?.name.text).toBe('Start')
    expect(result.lines[1].instruction).toBeUndefined()
    expect(result.lines[2].instruction?.mnemonic.text).toBe('HALT')
    expect(result.lines[3].range).toEqual({
      start: source.length,
      end: source.length
    })
    expect(parseAssembly('').lines).toHaveLength(1)
  })

  it('reports incomplete syntax and continues parsing subsequent lines', (): void => {
    const source = 'LOAD (12\nLOAD $\nLOAD @2(X)\nHALT\n'
    const result = parseAssembly(source)

    expect(result.diagnostics.map(({ message }) => message)).toEqual([
      "')' erwartet",
      'Zahl oder Bezeichner erwartet',
      "'SP' erwartet"
    ])
    expect(result.diagnostics[0].range).toEqual({
      start: source.indexOf('\n'),
      end: source.indexOf('\n')
    })
    expect(
      source.slice(
        result.diagnostics[2].range.start,
        result.diagnostics[2].range.end
      )
    ).toBe('X')
    expect(result.lines[0].instruction?.operand?.kind).toBe('indirect')
    expect(result.lines[1].instruction?.operand?.kind).toBe('immediate')
    expect(result.lines[3].instruction?.mnemonic.text).toBe('HALT')
    expect(result.tokens.map(({ text }) => text).join('')).toBe(source)
  })

  it('reports malformed hexadecimal numbers and extra syntax without losing later lines', (): void => {
    const result = parseAssembly('WORD 0xG\nLOAD 1 2\nHALT')

    expect(
      result.diagnostics.some(
        ({ range }) => range.start === 5 && range.end === 7
      )
    ).toBe(true)
    expect(
      result.diagnostics.some(({ message }) => message === 'Unerwartetes Token')
    ).toBe(true)
    expect(result.lines[2].instruction?.mnemonic.text).toBe('HALT')
  })

  it('leaves instruction, mode, and label validation to later semantic analysis', (): void => {
    const result = parseAssembly(
      'UNBEKANNT\nLOAD\nHALT 1\nJMP Fehlt\nPUSH\nLOAD (SP)\n'
    )

    expect(result.diagnostics).toEqual([])
    expect(result.lines[3].instruction?.operand?.value?.text).toBe('Fehlt')
    expect(result.lines[5].instruction?.operand).toMatchObject({
      kind: 'indirect',
      value: { text: 'SP' }
    })
  })

  it.each(['TestAlle.mia', 'TestErweitert.mia'])(
    'parses the valid assembler example %s',
    (file): void => {
      const source = readFileSync(
        new URL(`../../../examples/wiedemann/${file}`, import.meta.url),
        'utf8'
      )
      const result = parseAssembly(source)
      const errors = new ErrorManager()
      new Parser(new Scanner(source), new Memory(), errors, true).parse()

      expect(errors.errors).toEqual([])
      expect(result.diagnostics).toEqual([])
      expect(result.tokens.map(({ text }) => text).join('')).toBe(source)
    }
  )
})
