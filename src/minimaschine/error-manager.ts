/**
 * @module
 *
 * Collect machine error messages together with their source lines and
 * positions.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/FehlerVerwaltung.js
 */

/**
 * A machine error and its source location.
 */
export interface MachineError {
  /**
   * Error message.
   */
  message: string

  /**
   * One-based source line number.
   */
  line: number

  /**
   * Optional one-based source column or position.
   */
  position?: number
}

/**
 * Collects machine errors together with their source locations.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L4|Original Javascript source code}
 */
export class ErrorManager {
  /**
   * Recorded machine errors and their source locations.
   */
  declare errors: MachineError[]

  /**
   * Create an empty error collection.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L5|Original Javascript source code}
   */
  constructor() {
    this.errors = []
  }

  /**
   * Add an error message and its one-based source location.
   *
   * @param message - Error message to record.
   * @param line - One-based source line number.
   * @param position - Optional one-based source column or position.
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
   * Report whether at least one error has been recorded.
   *
   * @returns `true` if at least one error has been recorded; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L17|Original Javascript source code}
   */
  hasErrors(): boolean {
    return this.errors.length != 0
  }

  /**
   * Return the first recorded error message, if present.
   *
   * @returns The first error message, or `undefined` if no error is recorded.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L21|Original Javascript source code}
   */
  getErrorMessage(): string | undefined {
    return this.errors[0]?.message
  }

  /**
   * Return the source line of the first recorded error, if present.
   *
   * @returns The one-based source line, or `undefined` if no error is recorded.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L25|Original Javascript source code}
   */
  getErrorLine(): number | undefined {
    return this.errors[0]?.line
  }

  /**
   * Return the source column of the first recorded error, if present.
   *
   * @returns The source position, or `undefined` if it was not recorded.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/FehlerVerwaltung.js#L29|Original Javascript source code}
   */
  getErrorPosition(): number | undefined {
    return this.errors[0]?.position
  }

  /**
   * Clear all recorded errors.
   */
  clear(): void {
    this.errors = []
  }

  /**
   * Return the first recorded error, if present.
   *
   * @returns The first recorded machine error, or `undefined` if no error is
   *   recorded.
   */
  get first(): MachineError | undefined {
    return this.errors[0]
  }

  /**
   * Throw an error for the first recorded machine error.
   *
   * @param label - Text label to prefix the source location.
   * @param source - Optional complete source text used to calculate the source
   *   position.
   *
   * @throws {Error} If at least one error has been recorded.
   */
  check(label: string, source?: string): void {
    const error = this.first
    if (error == null) {
      return
    }

    let line = error.line
    let column = error.position
    if (source !== undefined && column !== undefined) {
      const prefix = source.slice(0, Math.max(0, column - 1))
      const lines = prefix.split('\n')
      line = lines.length
      column = lines[lines.length - 1].length + 1
    }
    const location = column === undefined ? `${line}` : `${line}:${column}`
    throw new Error(`${label}:${location}: ${error.message}`)
  }
}
