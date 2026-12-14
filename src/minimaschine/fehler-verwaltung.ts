/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/FehlerVerwaltung.js
 */

export class FehlerVerwaltung {
  declare meldungen: string[]
  declare positionen: number[]
  declare zeilen: number[]
  constructor() {
    this.meldungen = []
    this.zeilen = []
    this.positionen = []
  }

  FehlerEintragen(meldung: string, zeile: number, position: number): void {
    this.meldungen.push(meldung)
    this.zeilen.push(zeile)
    this.positionen.push(position)
  }

  FehlerAufgetreten(): boolean {
    return this.meldungen.length != 0
  }

  FehlertextMelden(): string | undefined {
    return this.meldungen[0]
  }

  FehlerzeileMelden(): number | undefined {
    return this.zeilen[0]
  }

  FehlerpositionMelden(): number | undefined {
    return this.positionen[0]
  }
}
