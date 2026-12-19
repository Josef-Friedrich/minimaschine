/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/FehlerVerwaltung.js
 */

/**
 * Collects machine errors together with their source locations.
 */
export class FehlerVerwaltung {
  declare meldungen: string[]
  declare zeilen: number[]
  declare positionen: number[]
  /**
   * Creates an empty error collection.
   */
  constructor() {
    this.meldungen = []
    this.zeilen = []
    this.positionen = []
  }

  /**
   * Adds an error message and its one-based source location.
   */
  FehlerEintragen(meldung: string, zeile: number, position: number): void {
    this.meldungen.push(meldung)
    this.zeilen.push(zeile)
    this.positionen.push(position)
  }

  /**
   * Reports whether at least one error has been recorded.
   */
  FehlerAufgetreten(): boolean {
    return this.meldungen.length != 0
  }

  /**
   * Returns the first recorded error message, if present.
   */
  FehlertextMelden(): string | undefined {
    return this.meldungen[0]
  }

  /**
   * Returns the source line of the first recorded error, if present.
   */
  FehlerzeileMelden(): number | undefined {
    return this.zeilen[0]
  }

  /**
   * Returns the source column of the first recorded error, if present.
   */
  FehlerpositionMelden(): number | undefined {
    return this.positionen[0]
  }
}
