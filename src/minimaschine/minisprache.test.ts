import { describe, expect, it } from 'vitest'

import { FehlerVerwaltung } from './fehler-verwaltung.js'
import { ParserEinfach, ParserErweitert } from './minisprache.js'

describe('ParserEinfach', (): void => {
  it('translates declarations, arithmetic, and assignments', (): void => {
    const fehler = new FehlerVerwaltung()
    const assembler = new ParserEinfach(
      'PROGRAM Demo; VAR a, b; BEGIN a := 1; b := a + 2; END Demo.',
      fehler
    ).Parse()

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('LOADI\t1')
    expect(assembler).toContain('ADDI\t2')
    expect(assembler).toContain('STORE\tb')
    expect(assembler).toContain('a:\tWORD\t0')
  })
})

describe('ParserErweitert', (): void => {
  it('translates procedure parameters and calls', (): void => {
    const fehler = new FehlerVerwaltung()
    const assembler = new ParserErweitert(
      'PROGRAM Demo; VAR a; PROCEDURE Inc(x); BEGIN a := x + 1; END Inc; BEGIN Inc(a); END Demo.',
      fehler
    ).Parse()

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('LOAD\t1(SP)')
    expect(assembler).toContain('JSR\tInc')
    expect(assembler).toContain('REL\t$1')
  })

  it('translates indexed array assignments and reports unknown names', (): void => {
    const fehler = new FehlerVerwaltung()
    const assembler = new ParserErweitert(
      'PROGRAM Demo; VAR values[2]; BEGIN values[0] := 7; END Demo.',
      fehler
    ).Parse()

    expect(fehler.FehlerAufgetreten()).toBe(false)
    expect(assembler).toContain('values:\tWORD\t0')
    expect(assembler).toContain('LOADI\t7')

    const fehlerhaft = new FehlerVerwaltung()
    new ParserErweitert(
      'PROGRAM Demo; BEGIN missing := 1; END Demo.',
      fehlerhaft
    ).Parse()
    expect(fehlerhaft.meldungen).toContain('Bezeichner nicht gefunden: missing')
  })
})
