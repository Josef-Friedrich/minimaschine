import { describe, expect, it } from 'vitest'

import { ErrorManager } from './error-manager.js'
import { SimpleParser, ExtendedParser } from './minilanguage.js'

describe('SimpleParser', (): void => {
  it('translates declarations, arithmetic, and assignments', (): void => {
    const fehler = new ErrorManager()
    const assembler = new SimpleParser(
      'PROGRAM Demo; VAR a, b; BEGIN a := 1; b := a + 2; END Demo.',
      fehler
    ).parse()

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('LOADI\t1')
    expect(assembler).toContain('ADDI\t2')
    expect(assembler).toContain('STORE\tb')
    expect(assembler).toContain('a:\tWORD\t0')
  })
})

describe('ExtendedParser', (): void => {
  it('translates procedure parameters and calls', (): void => {
    const fehler = new ErrorManager()
    const assembler = new ExtendedParser(
      'PROGRAM Demo; VAR a; PROCEDURE Inc(x); BEGIN a := x + 1; END Inc; BEGIN Inc(a); END Demo.',
      fehler
    ).parse()

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('LOAD\t1(SP)')
    expect(assembler).toContain('JSR\tInc')
    expect(assembler).toContain('REL\t$1')
  })

  it('translates indexed array assignments and reports unknown names', (): void => {
    const fehler = new ErrorManager()
    const assembler = new ExtendedParser(
      'PROGRAM Demo; VAR values[2]; BEGIN values[0] := 7; END Demo.',
      fehler
    ).parse()

    expect(fehler.hasErrors()).toBe(false)
    expect(assembler).toContain('values:\tWORD\t0')
    expect(assembler).toContain('LOADI\t7')

    const fehlerhaft = new ErrorManager()
    new ExtendedParser(
      'PROGRAM Demo; BEGIN missing := 1; END Demo.',
      fehlerhaft
    ).parse()
    expect(fehlerhaft.errors.map(({ message }) => message)).toContain(
      'Bezeichner nicht gefunden: missing'
    )
  })
})
