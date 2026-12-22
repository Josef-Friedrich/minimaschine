import { beforeEach, describe, expect, test } from 'vitest'

import { ErrorManager } from './error-manager.js'

describe('ErrorManager', (): void => {
  let error: ErrorManager

  beforeEach((): void => {
    error = new ErrorManager()
  })

  test('errors enthält Meldung, Zeile und optionale Position', (): void => {
    expect(error.errors).toEqual([])

    error.addError('Erste Meldung', 3, 5)
    error.addError('Zweite Meldung', 7)

    expect(error.errors).toEqual([
      { message: 'Erste Meldung', line: 3, position: 5 },
      { message: 'Zweite Meldung', line: 7 }
    ])
  })

  test('addError speichert weitere Fehler in Einfügereihenfolge', (): void => {
    error.addError('Erste Meldung', 3, 5)
    error.addError('Zweite Meldung', 7)

    expect(error.errors.map(({ message }) => message)).toEqual([
      'Erste Meldung',
      'Zweite Meldung'
    ])
  })

  test('hasErrors meldet, ob ein Fehler eingetragen wurde', (): void => {
    expect(error.hasErrors()).toBe(false)

    error.addError('Fehler', 1)

    expect(error.hasErrors()).toBe(true)
  })

  test('getErrorMessage liefert den ersten Fehlertext', (): void => {
    expect(error.getErrorMessage()).toBeUndefined()

    error.addError('Erster Fehler', 3)
    error.addError('Zweiter Fehler', 7)

    expect(error.getErrorMessage()).toBe('Erster Fehler')
  })

  test('getErrorLine liefert die erste Fehlerzeile', (): void => {
    expect(error.getErrorLine()).toBeUndefined()

    error.addError('Erster Fehler', 3)
    error.addError('Zweiter Fehler', 7)

    expect(error.getErrorLine()).toBe(3)
  })

  test('getErrorPosition liefert die erste Fehlerposition', (): void => {
    expect(error.getErrorPosition()).toBeUndefined()

    error.addError('Mit Position', 7, 11)
    error.addError('Weitere Meldung', 12, 15)

    expect(error.getErrorPosition()).toBe(11)

    const ohnePosition = new ErrorManager()
    ohnePosition.addError('Ohne Position', 3)

    expect(ohnePosition.getErrorPosition()).toBeUndefined()
  })
})
