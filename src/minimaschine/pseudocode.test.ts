import { describe, expect, it } from 'vitest'

import { ErrorManager } from './error-manager.js'
import { PseudocodeParser, ExtendedPseudocodeParser } from './pseudocode.js'

function parseEinfach(source: string): {
  assembler: string
  fehler: ErrorManager
} {
  const fehler = new ErrorManager()
  const assembler = new PseudocodeParser(source, fehler).parse()
  return { assembler, fehler }
}

function parseErweitert(source: string): {
  assembler: string
  fehler: ErrorManager
} {
  const fehler = new ErrorManager()
  const assembler = new ExtendedPseudocodeParser(source, fehler).parse()
  return { assembler, fehler }
}

describe('SimpleParser', (): void => {
  it('translates variable declarations and integer assignments', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Zuweisung\nvar a, b: GANZZAHL\na = 7\nb = a + 5\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('LOADI\t7')
    expect(assembler).toContain('STORE\ta')
    expect(assembler).toContain('LOAD\ta')
    expect(assembler).toContain('ADDI\t5')
    expect(assembler).toContain('STORE\tb')
    expect(assembler).toMatch(/HALT/)
    expect(assembler).toContain('a:\tWORD\t0')
    expect(assembler).toContain('b:\tWORD\t0')
  })

  it('translates a conditional statement with an else branch', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Bedingung\nvar x: GANZZAHL\nfalls x == 0 dann\nx = 1\nsonst\nx = 2\nendefalls\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('CMPI\t0')
    expect(assembler).toMatch(/JMPNZ|JMPZ/)
    expect(assembler).toContain('LOADI\t1')
    expect(assembler).toContain('LOADI\t2')
  })

  it('translates pre-test, post-test, and counted loops', (): void => {
    const eingang = parseEinfach(
      'programm Schleife\nvar i: GANZZAHL\ni = 1\nwiederhole solange i < 3\ni = i + 1\nendewiederhole\nendeprogramm\n'
    )
    expect(eingang.fehler.hasErrors()).toBe(false)
    expect(eingang.assembler).toContain('JMP')
    expect(eingang.assembler).toContain('LOAD\ti')
    expect(eingang.assembler).toContain('STORE\ti')

    const abgang = parseEinfach(
      'programm Abgang\nvar i: GANZZAHL\ni = 1\nwiederhole\ni = i + 1\nbis i >= 5\nendeprogramm\n'
    )
    expect(abgang.fehler.hasErrors()).toBe(false)
    expect(abgang.assembler).toContain('JMP')
    expect(abgang.assembler).toContain('CMPI\t5')

    const zaehler = parseEinfach(
      'programm Zaehler\nvar i, summe: GANZZAHL\nzähle i von 1 bis 3\nsumme = summe + i\nendezähle\nendeprogramm\n'
    )
    expect(zaehler.fehler.hasErrors()).toBe(false)
    expect(zaehler.assembler).toContain('LOADI\t1')
    expect(zaehler.assembler).toContain('STORE\tsumme')
  })

  it('translates array declarations and indexed assignments', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Feld\nvar feld: FELD<GANZZAHL>[3]\nfeld[0] = 15\nfeld[1] = feld[0]\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('feld:')
    expect(assembler).toContain('LOADI\t15')
    expect(assembler).toMatch(/STORE\t\(hi\$1\)|STORE/)
  })

  it('translates switch statements with multiple case values and an else branch', (): void => {
    const { assembler, fehler } = parseEinfach(
      'programm Auswahl\nvar i, wert: GANZZAHL\ni = 2\nunterscheide i\nfall 1:\nwert = 10\nfall 2, 3:\nwert = 20\nsonst:\nwert = -1\nendeunterscheide\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('CMPI')
    expect(assembler).toContain('JMPP')
    expect(assembler).toContain('WORD')
  })

  it('reports missing programs and unknown variables', (): void => {
    const fehlendesProgramm = parseEinfach('x = 1\n')
    expect(fehlendesProgramm.fehler.getErrorMessage()).toBe(
      "'programm' erwartet"
    )

    const unbekannt = parseEinfach(
      'programm Fehler\nunbekannt = 1\nendeprogramm\n'
    )
    expect(unbekannt.fehler.getErrorMessage()).toBe(
      'Unbekannte Variable unbekannt'
    )
  })

  it('reports type conflicts and duplicate identifiers', (): void => {
    const typkonflikt = parseEinfach(
      'programm Fehler\nvar wahr: WAHRHEITSWERT\nvar zahl: GANZZAHL\nzahl = WAHR\nendeprogramm\n'
    )
    expect(typkonflikt.fehler.getErrorMessage()).toBe('gleiche Typen erwartet')

    const doppelt = parseEinfach(
      'programm Fehler\nvar a, a: GANZZAHL\nendeprogramm\n'
    )
    expect(doppelt.fehler.getErrorMessage()).toBe('Bezeichner schon vereinbart')
  })

  it('reports missing block ends', (): void => {
    const { fehler } = parseEinfach(
      'programm Fehler\nvar x: GANZZAHL\nfalls WAHR dann\nx = 1\n'
    )

    expect(fehler.hasErrors()).toBe(true)
    expect(fehler.errors.map(({ message }) => message)).toContain(
      "'endefalls' erwartet"
    )
  })
})

describe('ExtendedParser', (): void => {
  it('translates recursive methods with a return value', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm Fakultaet\nvar res: GANZZAHL\nmethode Fak(nr: GANZZAHL) -> GANZZAHL\nfalls nr == 1 dann\nreturn 1\nsonst\nreturn nr * Fak(nr - 1)\nendefalls\nendemethode\nres = Fak(6)\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('Fak:')
    expect(assembler).toContain('JSR')
    expect(assembler).toContain('RTS')
  })

  it('translates procedures without return values and mutual calls', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm FlipFlop\nvar res: WAHRHEITSWERT\nmethode Odd(n: GANZZAHL)\nfalls n == 0 dann\nres = FALSCH\nreturn\nsonst\nEven(n - 1)\nendefalls\nendemethode\nmethode Even(n: GANZZAHL)\nfalls n == 0 dann\nres = WAHR\nreturn\nsonst\nOdd(n - 1)\nendefalls\nendemethode\nres = FALSCH\nEven(4)\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('Odd:')
    expect(assembler).toContain('Even:')
    expect(assembler).toContain('JSR')
    expect(assembler).toContain('RTS')
  })

  it('translates for-all loops over an array', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm FuerAlle\nvar feld: FELD<GANZZAHL>[3]\nvar summe: GANZZAHL\nfeld[0] = 1\nfeld[1] = 2\nfeld[2] = 3\nfür alle elt in feld\nsumme = summe + elt\nendefür\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('feld:')
    expect(assembler).toContain('M$')
    expect(assembler).toContain('JMP')
  })

  it('translates extended loops and multiple-selection statements', (): void => {
    const { assembler, fehler } = parseErweitert(
      'programm Auswahl\nvar i, wert: GANZZAHL\nzähle i von 0 bis 3\nunterscheide i\nfall 0:\nwert = 5\nfall 2, 3:\nwert = 7\nsonst:\nwert = -1\nendeunterscheide\nendezähle\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('WORD')
    expect(assembler).toContain('M$')
  })

  it('reports missing method parameters or method ends', (): void => {
    const fehlenderParameter = parseErweitert(
      'programm Fehler\nmethode Test(n GANZZAHL)\nreturn\nendemethode\nendeprogramm\n'
    )
    expect(fehlenderParameter.fehler.hasErrors()).toBe(true)
    expect(
      fehlenderParameter.fehler.errors.map(({ message }) => message)
    ).toContain("':' erwartet")

    const fehlendesEnde = parseErweitert(
      'programm Fehler\nmethode Test()\nreturn\nendeprogramm\n'
    )
    expect(fehlendesEnde.fehler.hasErrors()).toBe(true)
    expect(fehlendesEnde.fehler.errors.map(({ message }) => message)).toContain(
      "'endemethode' erwartet"
    )
  })

  it('reports unknown method calls', (): void => {
    const { fehler } = parseErweitert(
      'programm Fehler\nUnbekannt(1)\nendeprogramm\n'
    )

    expect(fehler.hasErrors()).toBe(true)
    expect(fehler.errors.map(({ message }) => message)).toContain(
      'Unbekannter Bezeichner Unbekannt'
    )
  })

  it('Factorial', () => {
    const { assembler } = parseErweitert(`programm Fakultaet2
var res: GANZZAHL

methode Fak(nr:GANZZAHL) -> GANZZAHL
    falls nr == 1 dann
        return 1
    sonst
        return nr * Fak(nr - 1)
    endefalls
endemethode

    res = Fak(6)
endeprogramm
`)

    expect(assembler).toBe(`	JMP	M$Start
Fak:
#Zeile 5
	LOAD	1(SP)
	CMPI	1
	JMPNZ	M$4
M$3:
#Zeile 7
	LOADI	1
	JMP	M$1
	JMP	M$2
M$4:
#Zeile 8
	LOAD	1(SP)
	SUBI	1
	PUSH
	JSR	Fak
	REL	$1
	PUSH
	LOAD	2(SP)
	MUL	0(SP)
	REL	$1
	JMP	M$1
M$2:
M$1:
	RTS
M$Start:
#Zeile 12
	LOADI	6
	PUSH
	JSR	Fak
	REL	$1
	STORE	res
M$5:
	HALT
res:	WORD	0
`)
  })
})
