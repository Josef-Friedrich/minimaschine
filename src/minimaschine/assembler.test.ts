import { describe, expect, it } from 'vitest'
import { FehlerVerwaltung } from './fehler-verwaltung.js'
import { Speicher } from './speicher.js'
import { Parser, Scanner } from './assembler.js'

function parse(source: string, erweitert = false) {
  const speicher = new Speicher()
  const fehler = new FehlerVerwaltung()
  new Parser(new Scanner(source), speicher, fehler, erweitert).Parse()
  return { speicher, fehler }
}

function words(speicher: Speicher, length: number): number[] {
  return Array.from({ length }, (_, adresse) =>
    speicher.WortMitVorzeichenGeben(adresse)
  )
}

describe('Scanner', (): void => {
  it('erkennt Bezeichner, Dezimal- und Hexzahlen, Adressierungszeichen und Zeilenenden', (): void => {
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

  it('meldet ungültige Zeichen und ungültige Hexzahlen als illegal', (): void => {
    const scanner = new Scanner('? 0xG')

    expect(scanner.NächstesToken()).toBe(scanner.illegal)
    expect(scanner.NächstesToken()).toBe(scanner.illegal)
  })
})

describe('Parser', (): void => {
  it('kodiert direkte, indirekte und unmittelbare Adressierung samt Hex- und Negativwerten', (): void => {
    const { speicher, fehler } = parse(
      'LOAD 10\nLOAD (0x10)\nLOAD $-2\nWORD -7\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(words(speicher, 7)).toEqual([276, 10, 788, 16, 532, -2, -7])
  })

  it('löst vorwärts und rückwärts referenzierte Marken auf', (): void => {
    const { speicher, fehler } = parse(
      'JMP Ende\nStart:\nJMP Start\nEnde: HALT\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(words(speicher, 6)).toEqual([292, 4, 292, 2, 99, 0])
  })

  it('akzeptiert die erweiterte Stack-Adressierung und Stack-Befehle', (): void => {
    const { speicher, fehler } = parse(
      'LOAD 3(SP)\nLOAD @2(SP)\nLOAD $4(SP)\nJSR Unterprogramm\nPUSH\nRSV $2\nUnterprogramm: RTS\n',
      true
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(words(speicher, 14)).toEqual([
      1044, 3, 1300, 2, 1556, 4, 261, 12, 25, 0, 519, 2, 6, 0
    ])
  })

  it('meldet unbekannte Befehle mit der Quellzeile', (): void => {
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
  ])('meldet ungültige Eingabe für "%s"', (source, meldung): void => {
    const { fehler } = parse(source)

    expect(fehler.FehlertextMelden()).toBe(meldung)
  })

  it('meldet doppelte und nicht definierte Marken', (): void => {
    const { fehler } = parse('Start: NOOP\nStart: HALT\nJMP Fehlt\n')

    expect(fehler.FehlerAufgetreten()).toBe(true)
    expect(fehler.FehlertextMelden()).toBe('Marke doppelt vereinbart')
    expect(fehler.meldungen).toContain('Marke nicht definiert: Fehlt')
  })
})
