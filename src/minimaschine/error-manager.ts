/**
 * @module
 *
 * Collects machine error messages together with their source lines and
 * positions.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/FehlerVerwaltung.js
 */

/**
 * A machine error and its source location.
 */
export interface MachineError {
  message: string
  line: number
  position?: number
}

/**
 * Collects machine errors together with their source locations.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L4|Original Javascript source code}
 */
export class ErrorManager {
  declare errors: MachineError[]

  /**
   * Creates an empty error collection.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L5|Original Javascript source code}
   */
  constructor() {
    this.errors = []
  }

  /**
   * Adds an error message and its one-based source location.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L9|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L11|Original Javascript source code}
   */
  addError(message: string, line: number, position?: number): void {
    this.errors.push({
      message,
      line,
      ...(position === undefined ? {} : { position })
    })
  }

  /**
   * Reports whether at least one error has been recorded.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L17|Original Javascript source code}
   */
  hasErrors(): boolean {
    return this.errors.length != 0
  }

  /**
   * Returns the first recorded error message, if present.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L21|Original Javascript source code}
   */
  getErrorMessage(): string | undefined {
    return this.errors[0]?.message
  }

  /**
   * Returns the source line of the first recorded error, if present.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L25|Original Javascript source code}
   */
  getErrorLine(): number | undefined {
    return this.errors[0]?.line
  }

  /**
   * Returns the source column of the first recorded error, if present.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L29|Original Javascript source code}
   */
  getErrorPosition(): number | undefined {
    return this.errors[0]?.position
  }
}
