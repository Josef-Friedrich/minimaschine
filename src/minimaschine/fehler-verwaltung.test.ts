import { beforeEach, describe, expect, test } from 'vitest'

import { ErrorManager } from './fehler-verwaltung.js'

describe('ErrorManager', (): void => {
  let fehler: ErrorManager

  beforeEach((): void => {
    fehler = new ErrorManager()
  })

  test('messages enthält die eingetragenen Fehlermeldungen', (): void => {
    expect(fehler.messages).toEqual([])

    fehler.messages.push('Erste Meldung')
    fehler.messages.push('Zweite Meldung')

    expect(fehler.messages).toEqual(['Erste Meldung', 'Zweite Meldung'])
  })

  test('lines enthält die eingetragenen Quellzeilen', (): void => {
    expect(fehler.lines).toEqual([])

    fehler.lines.push(3)
    fehler.lines.push(7)

    expect(fehler.lines).toEqual([3, 7])
  })

  test('positions enthält die eingetragenen Quellpositionen', (): void => {
    expect(fehler.positions).toEqual([])

    fehler.positions.push(5)
    fehler.positions.push(undefined)

    expect(fehler.positions).toEqual([5, undefined])
  })

  test('addError synchronisiert Meldung, Zeile und Position', (): void => {
    fehler.addError('Erste Meldung', 3, 5)
    fehler.addError('Zweite Meldung', 7)

    expect(fehler.messages).toEqual(['Erste Meldung', 'Zweite Meldung'])
    expect(fehler.lines).toEqual([3, 7])
    expect(fehler.positions).toEqual([5, undefined])
  })

  test('hasErrors meldet, ob ein Fehler eingetragen wurde', (): void => {
    expect(fehler.hasErrors()).toBe(false)

    fehler.addError('Fehler', 1)

    expect(fehler.hasErrors()).toBe(true)
  })

  test('getErrorMessage liefert den ersten Fehlertext', (): void => {
    expect(fehler.getErrorMessage()).toBeUndefined()

    fehler.addError('Erster Fehler', 3)
    fehler.addError('Zweiter Fehler', 7)

    expect(fehler.getErrorMessage()).toBe('Erster Fehler')
  })

  test('getErrorLine liefert die erste Fehlerzeile', (): void => {
    expect(fehler.getErrorLine()).toBeUndefined()

    fehler.addError('Erster Fehler', 3)
    fehler.addError('Zweiter Fehler', 7)

    expect(fehler.getErrorLine()).toBe(3)
  })

  test('getErrorPosition liefert die erste Fehlerposition', (): void => {
    expect(fehler.getErrorPosition()).toBeUndefined()

    fehler.addError('Mit Position', 7, 11)
    fehler.addError('Weitere Meldung', 12, 15)

    expect(fehler.getErrorPosition()).toBe(11)

    const ohnePosition = new ErrorManager()
    ohnePosition.addError('Ohne Position', 3)

    expect(ohnePosition.getErrorPosition()).toBeUndefined()
  })
})
