import { describe, expect, it } from 'vitest'
import { FehlerVerwaltung } from './fehler-verwaltung.js'
import { ParserEinfach, ParserErweitert } from './pseudocode.js'

function parseEinfach(source: string): {
  assembler: string
  fehler: FehlerVerwaltung
} {
  const fehler = new FehlerVerwaltung()
  const assembler = new ParserEinfach(source, fehler).Parse()
  return { assembler, fehler }
}

function parseErweitert(source: string): {
  assembler: string
  fehler: FehlerVerwaltung
} {
  const fehler = new FehlerVerwaltung()
  const assembler = new ParserErweitert(source, fehler).Parse()
  return { assembler, fehler }
}

describe('ParserEinfach', (): void => {
  it('übersetzt Variablenvereinbarungen und Ganzzahlzuweisungen', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Zuweisung\nvar a, b: GANZZAHL\na = 7\nb = a + 5\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('LOADI\t7')
    expect(assembler).toContain('STORE\ta')
    expect(assembler).toContain('LOAD\ta')
    expect(assembler).toContain('ADDI\t5')
    expect(assembler).toContain('STORE\tb')
    expect(assembler).toMatch(/HALT/)
    expect(assembler).toContain('a:\tWORD\t0')
    expect(assembler).toContain('b:\tWORD\t0')
  })

  it('übersetzt eine bedingte Anweisung mit sonst-Zweig', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Bedingung\nvar x: GANZZAHL\nfalls x == 0 dann\nx = 1\nsonst\nx = 2\nendefalls\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('CMPI\t0')
    expect(assembler).toMatch(/JMPNZ|JMPZ/)
    expect(assembler).toContain('LOADI\t1')
    expect(assembler).toContain('LOADI\t2')
  })

  it('übersetzt Eintritts-, Abgangs- und Zählschleifen', (): void => {
    const eingang = parseEinfach(
      'programm Schleife\nvar i: GANZZAHL\ni = 1\nwiederhole solange i < 3\ni = i + 1\nendewiederhole\nendeprogramm\n'
    )
    expect(eingang.fehler.FehlerAufgetreten()).toBe(false)
    expect(eingang.assembler).toContain('JMP')
    expect(eingang.assembler).toContain('LOAD\ti')
    expect(eingang.assembler).toContain('STORE\ti')

    const abgang = parseEinfach(
      'programm Abgang\nvar i: GANZZAHL\ni = 1\nwiederhole\ni = i + 1\nbis i >= 5\nendeprogramm\n'
    )
    expect(abgang.fehler.FehlerAufgetreten()).toBe(false)
    expect(abgang.assembler).toContain('JMP')
    expect(abgang.assembler).toContain('CMPI\t5')

    const zaehler = parseEinfach(
      'programm Zaehler\nvar i, summe: GANZZAHL\nzähle i von 1 bis 3\nsumme = summe + i\nendezähle\nendeprogramm\n'
    )
    expect(zaehler.fehler.FehlerAufgetreten()).toBe(false)
    expect(zaehler.assembler).toContain('LOADI\t1')
    expect(zaehler.assembler).toContain('STORE\tsumme')
  })

  it('übersetzt Feldvereinbarung und indizierte Zuweisungen', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Feld\nvar feld: FELD<GANZZAHL>[3]\nfeld[0] = 15\nfeld[1] = feld[0]\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('feld:')
    expect(assembler).toContain('LOADI\t15')
    expect(assembler).toMatch(/STORE\t\(hi\$1\)|STORE/)
  })

  it('übersetzt unterscheide mit mehreren Auswahlwerten und sonst', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Auswahl\nvar i, wert: GANZZAHL\ni = 2\nunterscheide i\nfall 1:\nwert = 10\nfall 2, 3:\nwert = 20\nsonst:\nwert = -1\nendeunterscheide\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('CMPI')
    expect(assembler).toContain('JMPP')
    expect(assembler).toContain('WORD')
  })

  it('meldet fehlendes Programm und unbekannte Variablen', (): void => {
    const fehlendesProgramm = parseEinfach('x = 1\n')
    expect(fehlendesProgramm.fehler.FehlertextMelden()).toBe(
      "'programm' erwartet"
    )

    const unbekannt = parseEinfach(
      'programm Fehler\nunbekannt = 1\nendeprogramm\n'
    )
    expect(unbekannt.fehler.FehlertextMelden()).toBe(
      'Unbekannte Variable unbekannt'
    )
  })

  it('meldet Typkonflikte und doppelte Bezeichner', (): void => {
    const typkonflikt = parseEinfach(
      'programm Fehler\nvar wahr: WAHRHEITSWERT\nvar zahl: GANZZAHL\nzahl = WAHR\nendeprogramm\n'
    )
    expect(typkonflikt.fehler.FehlertextMelden()).toBe('gleiche Typen erwartet')

    const doppelt = parseEinfach(
      'programm Fehler\nvar a, a: GANZZAHL\nendeprogramm\n'
    )
    expect(doppelt.fehler.FehlertextMelden()).toBe(
      'Bezeichner schon vereinbart'
    )
  })

  it('meldet fehlende Blockenden', (): void => {
    const { fehler } = parseEinfach(
      'programm Fehler\nvar x: GANZZAHL\nfalls WAHR dann\nx = 1\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(true)
    expect(fehler.meldungen).toContain("'endefalls' erwartet")
  })
})

describe('ParserErweitert', (): void => {
  it('übersetzt rekursive Methoden mit Rückgabewert', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm Fakultaet\nvar res: GANZZAHL\nmethode Fak(nr: GANZZAHL) -> GANZZAHL\nfalls nr == 1 dann\nreturn 1\nsonst\nreturn nr * Fak(nr - 1)\nendefalls\nendemethode\nres = Fak(6)\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('Fak:')
    expect(assembler).toContain('JSR')
    expect(assembler).toContain('RTS')
  })

  it('übersetzt Verfahren ohne Rückgabewert und gegenseitige Aufrufe', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm FlipFlop\nvar res: WAHRHEITSWERT\nmethode Odd(n: GANZZAHL)\nfalls n == 0 dann\nres = FALSCH\nreturn\nsonst\nEven(n - 1)\nendefalls\nendemethode\nmethode Even(n: GANZZAHL)\nfalls n == 0 dann\nres = WAHR\nreturn\nsonst\nOdd(n - 1)\nendefalls\nendemethode\nres = FALSCH\nEven(4)\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('Odd:')
    expect(assembler).toContain('Even:')
    expect(assembler).toContain('JSR')
    expect(assembler).toContain('RTS')
  })

  it('übersetzt für-alle über ein Feld', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm FuerAlle\nvar feld: FELD<GANZZAHL>[3]\nvar summe: GANZZAHL\nfeld[0] = 1\nfeld[1] = 2\nfeld[2] = 3\nfür alle elt in feld\nsumme = summe + elt\nendefür\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('feld:')
    expect(assembler).toContain('M$')
    expect(assembler).toContain('JMP')
  })

  it('übersetzt erweiterte Schleifen und Mehrfachauswahl', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm Auswahl\nvar i, wert: GANZZAHL\nzähle i von 0 bis 3\nunterscheide i\nfall 0:\nwert = 5\nfall 2, 3:\nwert = 7\nsonst:\nwert = -1\nendeunterscheide\nendezähle\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('WORD')
    expect(assembler).toContain('M$')
  })

  it('meldet fehlende Methodenparameter oder Methodenenden', (): void => {
    const fehlenderParameter = parseErweitert(
      'programm Fehler\nmethode Test(n GANZZAHL)\nreturn\nendemethode\nendeprogramm\n'
    )
    expect(fehlenderParameter.fehler.FehlerAufgetreten()).toBe(true)
    expect(fehlenderParameter.fehler.meldungen).toContain("':' erwartet")

    const fehlendesEnde = parseErweitert(
      'programm Fehler\nmethode Test()\nreturn\nendeprogramm\n'
    )
    expect(fehlendesEnde.fehler.FehlerAufgetreten()).toBe(true)
    expect(fehlendesEnde.fehler.meldungen).toContain("'endemethode' erwartet")
  })

  it('meldet unbekannte Methodenaufrufe', (): void => {
    const { fehler } = parseErweitert(
      'programm Fehler\nUnbekannt(1)\nendeprogramm\n'
    )

    expect(fehler.FehlerAufgetreten()).toBe(true)
    expect(fehler.meldungen).toContain('Unbekannter Bezeichner Unbekannt')
  })
})
