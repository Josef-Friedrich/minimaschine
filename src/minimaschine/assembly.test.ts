import { describe, expect, it } from 'vitest'

import { Parser, Scanner } from './assembler.js'
import { FehlerVerwaltung } from './fehler-verwaltung.js'
import { Memory } from './memory.js'

function parse(
  source: string,
  extended = false
): { memory: Memory; errors: FehlerVerwaltung } {
  const memory = new Memory()
  const errors = new FehlerVerwaltung()
  new Parser(new Scanner(source), memory, errors, extended).parse()
  return { memory, errors }
}

function words(memory: Memory, length: number): number[] {
  return Array.from({ length }, (_, address) => memory.getSignedWord(address))
}

describe('Scanner', (): void => {
  it('recognizes identifiers, decimal and hexadecimal numbers, addressing characters, and line endings', (): void => {
    const scanner = new Scanner('Äpfel_2$: 42 0x2a\r\n# Kommentar\nLOAD $-1')

    expect(scanner.nextToken()).toBe(scanner.identifier)
    expect(scanner.getIdentifier()).toBe('Äpfel_2$')
    expect(scanner.nextToken()).toBe(scanner.colon)
    expect(scanner.nextToken()).toBe(scanner.number)
    expect(scanner.getNumber()).toBe(42)
    expect(scanner.nextToken()).toBe(scanner.number)
    expect(scanner.getNumber()).toBe(42)
    expect(scanner.nextToken()).toBe(scanner.lineBreak)
    expect(scanner.getLine()).toBe(2)
    expect(scanner.nextToken()).toBe(scanner.lineBreak)
    expect(scanner.getLine()).toBe(3)
    expect(scanner.nextToken()).toBe(scanner.identifier)
    expect(scanner.getIdentifier()).toBe('LOAD')
    expect(scanner.nextToken()).toBe(scanner.dollarSign)
    expect(scanner.nextToken()).toBe(scanner.minus)
    expect(scanner.nextToken()).toBe(scanner.number)
    expect(scanner.getNumber()).toBe(1)
    expect(scanner.nextToken()).toBe(scanner.eof)
  })

  it('reports invalid characters and invalid hexadecimal numbers as illegal', (): void => {
    const scanner = new Scanner('? 0xG')

    expect(scanner.nextToken()).toBe(scanner.illegal)
    expect(scanner.nextToken()).toBe(scanner.illegal)
  })
})

describe('Parser', (): void => {
  it('encodes direct, indirect, and immediate addressing with hexadecimal and negative values', (): void => {
    const { memory, errors } = parse(
      'LOAD 10\nLOAD (0x10)\nLOAD $-2\nWORD -7\n'
    )

    expect(errors.FehlerAufgetreten()).toBe(false)
    expect(words(memory, 7)).toEqual([276, 10, 788, 16, 532, -2, -7])
  })

  it('resolves forward and backward referenced labels', (): void => {
    const { memory, errors } = parse(
      'JMP Ende\nStart:\nJMP Start\nEnde: HALT\n'
    )

    expect(errors.FehlerAufgetreten()).toBe(false)
    expect(words(memory, 6)).toEqual([292, 4, 292, 2, 99, 0])
  })

  it('accepts extended stack addressing and stack instructions', (): void => {
    const { memory, errors } = parse(
      'LOAD 3(SP)\nLOAD @2(SP)\nLOAD $4(SP)\nJSR Unterprogramm\nPUSH\nRSV $2\nUnterprogramm: RTS\n',
      true
    )

    expect(errors.FehlerAufgetreten()).toBe(false)
    expect(words(memory, 14)).toEqual([
      1044, 3, 1300, 2, 1556, 4, 261, 12, 25, 0, 519, 2, 6, 0
    ])
  })

  it('reports unknown instructions with the source line', (): void => {
    const { errors } = parse('HALT\nQUATSCH\n')

    expect(errors.FehlertextMelden()).toBe('Kein gültiger Befehl: QUATSCH')
    expect(errors.FehlerzeileMelden()).toBe(2)
  })

  it.each([
    ['LOAD', 'Fehlender Adressteil'],
    ['HALT 1', 'Unzulässige Adressteile'],
    ['STORE $1', 'Unzulässige Adressart'],
    ['WORD ?', 'Zahl erwartet'],
    ['PUSH', 'Erweiterte Befehle nicht zulässig']
  ])('reports invalid input for "%s"', (source, message): void => {
    const { errors } = parse(source)

    expect(errors.FehlertextMelden()).toBe(message)
  })

  it('reports duplicate and undefined labels', (): void => {
    const { errors } = parse('Start: NOOP\nStart: HALT\nJMP Fehlt\n')

    expect(errors.FehlerAufgetreten()).toBe(true)
    expect(errors.FehlertextMelden()).toBe('Marke doppelt vereinbart')
    expect(errors.meldungen).toContain('Marke nicht definiert: Fehlt')
  })
})
