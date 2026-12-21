/**
 * @module
 *
 * Collects machine error messages together with their source lines and
 * positions.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/FehlerVerwaltung.js
 */

/**
 * Collects machine errors together with their source locations.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L4|Original Javascript source code}
 */
export class FehlerVerwaltung {
  declare meldungen: string[]
  declare zeilen: number[]
  declare positionen: (number | undefined)[]

  /**
   * Creates an empty error collection.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L5|Original Javascript source code}
   */
  constructor() {
    this.meldungen = []
    this.zeilen = []
    this.positionen = []
  }

  /**
   * Adds an error message and its one-based source location.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L9|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L11|Original Javascript source code}
   */
  FehlerEintragen(meldung: string, zeile: number, position?: number): void {
    this.meldungen.push(meldung)
    this.zeilen.push(zeile)
    this.positionen.push(position)
  }

  /**
   * Reports whether at least one error has been recorded.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L17|Original Javascript source code}
   */
  FehlerAufgetreten(): boolean {
    return this.meldungen.length != 0
  }

  /**
   * Returns the first recorded error message, if present.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L21|Original Javascript source code}
   */
  FehlertextMelden(): string | undefined {
    return this.meldungen[0]
  }

  /**
   * Returns the source line of the first recorded error, if present.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L25|Original Javascript source code}
   */
  FehlerzeileMelden(): number | undefined {
    return this.zeilen[0]
  }

  /**
   * Returns the source column of the first recorded error, if present.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L29|Original Javascript source code}
   */
  FehlerpositionMelden(): number | undefined {
    return this.positionen[0]
  }
}
