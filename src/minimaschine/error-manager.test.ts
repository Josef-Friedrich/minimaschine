import { beforeEach, describe, expect, test } from 'vitest'

import { ErrorManager } from './error-manager.js'

describe('ErrorManager', (): void => {
  let error: ErrorManager

  beforeEach((): void => {
    error = new ErrorManager()
  })

  test('errors contains a message, line, and optional position', (): void => {
    expect(error.errors).toEqual([])

    error.addError('Erste Meldung', 3, 5)
    error.addError('Zweite Meldung', 7)

    expect(error.errors).toEqual([
      { message: 'Erste Meldung', line: 3, position: 5 },
      { message: 'Zweite Meldung', line: 7 }
    ])
  })

  test('addError stores further errors in insertion order', (): void => {
    error.addError('Erste Meldung', 3, 5)
    error.addError('Zweite Meldung', 7)

    expect(error.errors.map(({ message }) => message)).toEqual([
      'Erste Meldung',
      'Zweite Meldung'
    ])
  })

  test('hasErrors reports whether an error was recorded', (): void => {
    expect(error.hasErrors()).toBe(false)

    error.addError('Fehler', 1)

    expect(error.hasErrors()).toBe(true)
  })

  test('getErrorMessage returns the first error text', (): void => {
    expect(error.getErrorMessage()).toBeUndefined()

    error.addError('Erster Fehler', 3)
    error.addError('Zweiter Fehler', 7)

    expect(error.getErrorMessage()).toBe('Erster Fehler')
  })

  test('getErrorLine returns the first error line', (): void => {
    expect(error.getErrorLine()).toBeUndefined()

    error.addError('Erster Fehler', 3)
    error.addError('Zweiter Fehler', 7)

    expect(error.getErrorLine()).toBe(3)
  })

  test('getErrorPosition returns the first error position', (): void => {
    expect(error.getErrorPosition()).toBeUndefined()

    error.addError('Mit Position', 7, 11)
    error.addError('Weitere Meldung', 12, 15)

    expect(error.getErrorPosition()).toBe(11)

    const ohnePosition = new ErrorManager()
    ohnePosition.addError('Ohne Position', 3)

    expect(ohnePosition.getErrorPosition()).toBeUndefined()
  })

  test('clear removes all recorded errors', (): void => {
    error.addError('Erster Fehler', 3, 5)
    error.addError('Zweiter Fehler', 7)

    error.clear()

    expect(error.errors).toEqual([])
    expect(error.hasErrors()).toBe(false)
    expect(error.getErrorMessage()).toBeUndefined()
    expect(error.getErrorLine()).toBeUndefined()
    expect(error.getErrorPosition()).toBeUndefined()
  })
})
