import { describe, expect, it } from 'vitest'

import { Parser, Scanner } from './assembler.js'
import { FehlerVerwaltung } from './fehler-verwaltung.js'
import { Memory } from './memory.js'

function parse(
  source: string,
  erweitert = false
): { speicher: Memory; fehler: FehlerVerwaltung } {
  const speicher = new Memory()
  const fehler = new FehlerVerwaltung()
  new Parser(new Scanner(source), speicher, fehler, erweitert).Parse()
  return { speicher, fehler }
}

function words(speicher: Memory, length: number): number[] {
  return Array.from({ length }, (_, adresse) => speicher.getSignedWord(adresse))
}

describe('Scanner', (): void => {
  it('recognizes identifiers, decimal and hexadecimal numbers, addressing characters, and line endings', (): void => {
    const scanner = new Scanner('Äpfel_2$: 42 0x2a\r\n# Kommentar\nLOAD $-1')

    expect(scanner.NächstesToken()).toBe(scanner.bezeichner)
    expect(scanner.BezeichnerGeben()).toBe('Äpfel_2$')
    expect(scanner.NächstesToken()).toBe(scanner.doppelpunkt)
    expect(scanner.NächstesToken()).toBe(scanner.zahl)
    expect(scanner.ZahlGeben()).toBe(42)
    expect(scanner.NächstesToken()).toBe(scanner.zahl)
    expect(scanner.ZahlGeben()).toBe(42)
    expect(scanner.NächstesToken()).toBe(scanner.trennung)
    expect(scanner.ZeileGeben()).toBe(2)
    expect(scanner.NächstesToken()).toBe(scanner.trennung)
    expect(scanner.ZeileGeben()).toBe(3)
    expect(scanner.NächstesToken()).toBe(scanner.bezeichner)
    expect(scanner.BezeichnerGeben()).toBe('LOAD')
    expect(scanner.NächstesToken()).toBe(scanner.raute)
    expect(scanner.NächstesToken()).toBe(scanner.minus)
    expect(scanner.NächstesToken()).toBe(scanner.zahl)
    expect(scanner.ZahlGeben()).toBe(1)
    expect(scanner.NächstesToken()).toBe(scanner.eof)
  })

  it('reports invalid characters and invalid hexadecimal numbers as illegal', (): void => {
    const scanner = new Scanner('? 0xG')

    expect(scanner.NächstesToken()).toBe(scanner.illegal)
    expect(scanner.NächstesToken()).toBe(scanner.illegal)
  })
})

describe('Parser', (): void => {
  it('encodes direct, indirect, and immediate addressing with hexadecimal and negative values', (): void => {
    const { speicher, fehler } = parse(
      'LOAD 10\nLOAD (0x10)\nLOAD $-2\nWORD -7\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(words(speicher, 7)).toEqual([276, 10, 788, 16, 532, -2, -7])
  })

  it('resolves forward and backward referenced labels', (): void => {
    const { speicher, fehler } = parse(
      'JMP Ende\nStart:\nJMP Start\nEnde: HALT\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(words(speicher, 6)).toEqual([292, 4, 292, 2, 99, 0])
  })

  it('accepts extended stack addressing and stack instructions', (): void => {
    const { speicher, fehler } = parse(
      'LOAD 3(SP)\nLOAD @2(SP)\nLOAD $4(SP)\nJSR Unterprogramm\nPUSH\nRSV $2\nUnterprogramm: RTS\n',
      true
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(words(speicher, 14)).toEqual([
      1044, 3, 1300, 2, 1556, 4, 261, 12, 25, 0, 519, 2, 6, 0
    ])
  })

  it('reports unknown instructions with the source line', (): void => {
    const { fehler } = parse('HALT\nQUATSCH\n')

    expect(fehler.FehlertextMelden()).toBe('Kein gültiger Befehl: QUATSCH')
    expect(fehler.FehlerzeileMelden()).toBe(2)
  })

  it.each([
    ['LOAD', 'Fehlender Adressteil'],
    ['HALT 1', 'Unzulässige Adressteile'],
    ['STORE $1', 'Unzulässige Adressart'],
    ['WORD ?', 'Zahl erwartet'],
    ['PUSH', 'Erweiterte Befehle nicht zulässig']
  ])('reports invalid input for "%s"', (source, meldung): void => {
    const { fehler } = parse(source)

    expect(fehler.FehlertextMelden()).toBe(meldung)
  })

  it('reports duplicate and undefined labels', (): void => {
    const { fehler } = parse('Start: NOOP\nStart: HALT\nJMP Fehlt\n')

    expect(fehler.FehlerAufgetreten()).toBe(true)
    expect(fehler.FehlertextMelden()).toBe('Marke doppelt vereinbart')
    expect(fehler.meldungen).toContain('Marke nicht definiert: Fehlt')
  })
})
