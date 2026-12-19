import { describe, expect, it, vi } from 'vitest'
import { derSpeicher, Speicher, SpeicherBeobachter } from './speicher.js'

describe('Speicher', (): void => {
  it('initialisiert den gesamten Speicher und reservierte Worte', (): void => {
    const speicher = new Speicher()

    expect(speicher.speicher).toHaveLength(65536)
    expect(
      speicher.speicher.slice(0, 65534).every((wert): boolean => wert === 0)
    ).toBe(true)
    expect(speicher.WortMitVorzeichenGeben(0)).toBe(0)
    expect(speicher.WortMitVorzeichenGeben(65533)).toBe(0)
    expect(speicher.WortMitVorzeichenGeben(65534)).toBe(-1)
    expect(speicher.WortMitVorzeichenGeben(65535)).toBe(-1)
    expect(speicher.geändert).toBe(-1)
  })

  it('setzt und gibt vorzeichenbehaftete und vorzeichenlose Werte aus', (): void => {
    const speicher = new Speicher()

    speicher.WortSetzen(10, -32768)
    speicher.WortSetzen(11, -1)
    speicher.WortSetzen(12, 32767)

    expect(speicher.WortMitVorzeichenGeben(10)).toBe(-32768)
    expect(speicher.WortOhneVorzeichenGeben(10)).toBe(32768)
    expect(speicher.WortMitVorzeichenGeben(11)).toBe(-1)
    expect(speicher.WortOhneVorzeichenGeben(11)).toBe(65535)
    expect(speicher.WortMitVorzeichenGeben(12)).toBe(32767)
    expect(speicher.WortOhneVorzeichenGeben(12)).toBe(32767)
  })

  it('konvertiert vorzeichenlose 16-Bit-Werte beim Schreiben', (): void => {
    const speicher = new Speicher()

    speicher.WortSetzen(20, 32768)
    speicher.WortSetzen(21, 65535)

    expect(speicher.WortMitVorzeichenGeben(20)).toBe(-32768)
    expect(speicher.WortOhneVorzeichenGeben(20)).toBe(32768)
    expect(speicher.WortMitVorzeichenGeben(21)).toBe(-1)
    expect(speicher.WortOhneVorzeichenGeben(21)).toBe(65535)
  })

  it('behandelt negative Adressen als Addition von 65536', (): void => {
    const speicher = new Speicher()

    speicher.WortSetzen(-1, 123)
    speicher.WortSetzen(-2, -456)

    expect(speicher.WortMitVorzeichenGeben(-1)).toBe(123)
    expect(speicher.WortMitVorzeichenGeben(65535)).toBe(123)
    expect(speicher.WortMitVorzeichenGeben(-2)).toBe(-456)
    expect(speicher.WortMitVorzeichenGeben(65534)).toBe(-456)
  })

  it('meldet die zuletzt geänderte Adresse an alle Beobachter', (): void => {
    const speicher = new Speicher()
    const erster: SpeicherBeobachter = {
      SpeicherGeändertMelden: vi.fn()
    }
    const zweiter: SpeicherBeobachter = {
      SpeicherGeändertMelden: vi.fn()
    }

    speicher.Registrieren(erster)
    speicher.Registrieren(zweiter)
    speicher.WortSetzen(42, 99)

    expect(erster.SpeicherGeändertMelden).toHaveBeenCalledOnce()
    expect(erster.SpeicherGeändertMelden).toHaveBeenLastCalledWith(42)
    expect(zweiter.SpeicherGeändertMelden).toHaveBeenCalledOnce()
    expect(zweiter.SpeicherGeändertMelden).toHaveBeenLastCalledWith(42)

    speicher.Melden()
    expect(erster.SpeicherGeändertMelden).toHaveBeenCalledTimes(2)
    expect(erster.SpeicherGeändertMelden).toHaveBeenLastCalledWith(42)
  })

  it('löscht alle Worte und stellt die reservierten Worte wieder her', (): void => {
    const speicher = new Speicher()
    const beobachter: SpeicherBeobachter = {
      SpeicherGeändertMelden: vi.fn()
    }
    speicher.WortSetzen(100, 123)
    speicher.Registrieren(beobachter)

    speicher.SpeicherLöschen()

    expect(speicher.WortMitVorzeichenGeben(100)).toBe(0)
    expect(speicher.WortMitVorzeichenGeben(65534)).toBe(-1)
    expect(speicher.WortMitVorzeichenGeben(65535)).toBe(-1)
    expect(speicher.geändert).toBe(-1)
    expect(beobachter.SpeicherGeändertMelden).toHaveBeenCalledOnce()
    expect(beobachter.SpeicherGeändertMelden).toHaveBeenCalledWith(-1)
  })

  it('liefert die gemeinsame Speicherinstanz', (): void => {
    expect(Speicher.SpeicherGeben()).toBe(derSpeicher)
  })
})
