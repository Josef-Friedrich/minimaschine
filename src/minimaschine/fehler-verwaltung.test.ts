import { beforeEach, describe, expect, test } from 'vitest'

import { FehlerVerwaltung } from './fehler-verwaltung.js'

describe('FehlerVerwaltung', (): void => {
  let fehler: FehlerVerwaltung

  beforeEach((): void => {
    fehler = new FehlerVerwaltung()
  })

  test('meldungen enthält die eingetragenen Fehlermeldungen', (): void => {
    expect(fehler.meldungen).toEqual([])

    fehler.meldungen.push('Erste Meldung')
    fehler.meldungen.push('Zweite Meldung')

    expect(fehler.meldungen).toEqual(['Erste Meldung', 'Zweite Meldung'])
  })

  test('zeilen enthält die eingetragenen Quellzeilen', (): void => {
    expect(fehler.zeilen).toEqual([])

    fehler.zeilen.push(3)
    fehler.zeilen.push(7)

    expect(fehler.zeilen).toEqual([3, 7])
  })

  test('positionen enthält die eingetragenen Quellpositionen', (): void => {
    expect(fehler.positionen).toEqual([])

    fehler.positionen.push(5)
    fehler.positionen.push(undefined)

    expect(fehler.positionen).toEqual([5, undefined])
  })

  test('FehlerEintragen synchronisiert Meldung, Zeile und Position', (): void => {
    fehler.FehlerEintragen('Erste Meldung', 3, 5)
    fehler.FehlerEintragen('Zweite Meldung', 7)

    expect(fehler.meldungen).toEqual(['Erste Meldung', 'Zweite Meldung'])
    expect(fehler.zeilen).toEqual([3, 7])
    expect(fehler.positionen).toEqual([5, undefined])
  })

  test('FehlerAufgetreten meldet, ob ein Fehler eingetragen wurde', (): void => {
    expect(fehler.FehlerAufgetreten()).toBe(false)

    fehler.FehlerEintragen('Fehler', 1)

    expect(fehler.FehlerAufgetreten()).toBe(true)
  })

  test('FehlertextMelden liefert den ersten Fehlertext', (): void => {
    expect(fehler.FehlertextMelden()).toBeUndefined()

    fehler.FehlerEintragen('Erster Fehler', 3)
    fehler.FehlerEintragen('Zweiter Fehler', 7)

    expect(fehler.FehlertextMelden()).toBe('Erster Fehler')
  })

  test('FehlerzeileMelden liefert die erste Fehlerzeile', (): void => {
    expect(fehler.FehlerzeileMelden()).toBeUndefined()

    fehler.FehlerEintragen('Erster Fehler', 3)
    fehler.FehlerEintragen('Zweiter Fehler', 7)

    expect(fehler.FehlerzeileMelden()).toBe(3)
  })

  test('FehlerpositionMelden liefert die erste Fehlerposition', (): void => {
    expect(fehler.FehlerpositionMelden()).toBeUndefined()

    fehler.FehlerEintragen('Mit Position', 7, 11)
    fehler.FehlerEintragen('Weitere Meldung', 12, 15)

    expect(fehler.FehlerpositionMelden()).toBe(11)

    const ohnePosition = new FehlerVerwaltung()
    ohnePosition.FehlerEintragen('Ohne Position', 3)

    expect(ohnePosition.FehlerpositionMelden()).toBeUndefined()
  })
})
