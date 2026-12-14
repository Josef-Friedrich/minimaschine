/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Speicher.js
 */

export interface SpeicherBeobachter {
  SpeicherGeändertMelden(adresse: number): void
}

export class Speicher {
  declare beobachter: SpeicherBeobachter[]
  declare geändert: number
  declare speicher: number[]
  constructor() {
    this.beobachter = []
    this.speicher = []
    this.geändert = -1
    this.SpeicherLöschen()
  }

  Registrieren(beobachter: SpeicherBeobachter): void {
    this.beobachter.push(beobachter)
  }

  Melden(): void {
    for (const b of this.beobachter) {
      b.SpeicherGeändertMelden(this.geändert)
    }
  }

  SpeicherLöschen(): void {
    for (let i = 0; i < 65536; i++) {
      this.speicher[i] = 0
    }
    this.speicher[65535] = -1
    this.speicher[65534] = -1
    this.Melden()
  }

  WortSetzen(adresse: number, wert: number): void {
    if (wert > 32767) {
      wert -= 65536
    }
    if (adresse < 0) {
      adresse += 65536
    }
    this.speicher[adresse] = wert
    this.geändert = adresse
    this.Melden()
  }

  WortOhneVorzeichenGeben(adresse: number): number {
    let wert = this.WortMitVorzeichenGeben(adresse)
    if (wert < 0) {
      wert += 65536
    }
    return wert
  }

  WortMitVorzeichenGeben(adresse: number): number {
    if (adresse < 0) {
      adresse += 65536
    }
    return this.speicher[adresse]
  }

  static SpeicherGeben(): Speicher {
    return derSpeicher
  }
}

export const derSpeicher = new Speicher()
