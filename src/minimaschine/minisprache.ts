/**
 * @module
 *
 * Parses the high-level Minimaschine language, including variables and
 * procedures, and generates assembler output.
 */

import type { ErrorManager } from './error-manager.js'

/**
 * Builds the generated assembler text line by line.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L3|Original Java source code}
 */
class AssemblerText {
  /**
   * Stores the generated assembler text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L4|Original Java source code}
   */
  private ausgabe = ''

  /**
   * Adds a label, instruction, and optional address to the assembler output.
   *
   * @param marke - Optional assembler label.
   * @param befehl - Assembly instruction or operation name.
   * @param adresse - Optional assembler address.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L6|Original Java source code}
   */
  BefehlEintragen(
    marke: string | null,
    befehl: string | null,
    adresse: string | null
  ): void {
    let eingerückt = false
    let text: string
    if (marke !== null) {
      if (marke.startsWith('#')) {
        text = marke
        eingerückt = true
      } else {
        text = `${marke}:`
      }
    } else {
      text = ''
    }

    if (!eingerückt) {
      text += '\t'
    }
    if (befehl !== null) {
      text += befehl
      if (adresse !== null) {
        text += `\t${adresse}`
      }
    }
    this.ausgabe += `${text}\n`
  }

  /**
   * Returns the complete generated assembler text.
   *
   * @returns The complete generated assembler text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L35|Original Java source code}
   */
  AssemblerGeben(): string {
    return this.ausgabe
  }
}

/**
 * Represents an expression attribute that can load or operate on a value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L3|Original Java source code}
 */
abstract class Attribut {
  /**
   * Loads this expression attribute into the accumulator.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L4|Original Java source code}
   */
  abstract Laden(ausgabe: AssemblerText): void
  /**
   * Applies an operation and stores the result representation.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L6|Original Java source code}
   */
  abstract Operation(ausgabe: AssemblerText, befehl: string): void
}

/**
 * Represents a value that is already in the machine accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L3|Original Java source code}
 */
class AttributGeladen extends Attribut {
  /**
   * The value is already loaded, so no loading instruction is needed.
   *
   * @param _ausgabe - Value supplied for `_ausgabe`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L5|Original Java source code}
   */
  Laden(_ausgabe: AssemblerText): void {}

  /**
   * Emits an accumulator operation for the loaded value.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L9|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}ill`, null)
  }
}

/**
 * Represents an integer constant expression attribute.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L3|Original Java source code}
 */
class AttributKonstant extends Attribut {
  /**
   * Creates an integer constant attribute.
   *
   * @param wert - Numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L6|Original Java source code}
   */
  constructor(private wert: number) {
    super()
  }

  /**
   * Emits an immediate load instruction.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L11|Original Java source code}
   */
  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOADI', `${this.wert}`)
  }

  /**
   * Emits an immediate form of the operation.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L16|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}I`, `${this.wert}`)
  }
}

/**
 * Represents an expression attribute backed by a named variable.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L3|Original Java source code}
 */
class AttributVariable extends Attribut {
  /**
   * Creates an attribute backed by a named variable.
   *
   * @param name - Identifier name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L6|Original Java source code}
   */
  constructor(private name: string) {
    super()
  }

  /**
   * Loads the named variable into the accumulator.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L11|Original Java source code}
   */
  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOAD', this.name)
  }

  /**
   * Emits an operation using the named variable.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L16|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, befehl, this.name)
  }
}

/**
 * Base representation of a named identifier.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Bezeichner.java#L3|Original Java source code}
 */
class Bezeichner {
  /**
   * Creates an identifier with the given name.
   *
   * @param name - Identifier name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Bezeichner.java#L6|Original Java source code}
   */
  constructor(private name: string) {}

  /**
   * Returns the identifier name.
   *
   * @returns The identifier name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Bezeichner.java#L10|Original Java source code}
   */
  NamenGeben(): string {
    return this.name
  }
}

/**
 * Describes a variable, optionally as an array with a fixed length.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L3|Original Java source code}
 */
class Variable extends Bezeichner {
  /**
   * The field length, or `-1` for a scalar variable.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L4|Original Java source code}
   */
  private länge: number

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   */
  constructor(name: string)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param länge - Optional array length.
   */
  constructor(name: string, länge: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param länge - Optional array length.
   */
  constructor(name: string, länge = -1) {
    super(name)
    this.länge = länge
  }

  /**
   * Returns whether this variable represents an array.
   *
   * @returns `true` if the value represents an array; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L16|Original Java source code}
   */
  IstFeld(): boolean {
    return this.länge > -1
  }

  /**
   * Returns the array length or `-1` for a scalar variable.
   *
   * @returns The array length, or `-1` for a scalar value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L20|Original Java source code}
   */
  FeldlängeGeben(): number {
    return this.länge
  }
}

/**
 * Represents a variable with global storage.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/GlobaleVariable.java#L3|Original Java source code}
 */
class GlobaleVariable extends Variable {
  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   */
  constructor(name: string)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param länge - Optional array length.
   */
  constructor(name: string, länge: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param länge - Optional array length.
   */
  constructor(name: string, länge?: number) {
    if (länge === undefined) {
      super(name)
    } else {
      super(name, länge)
    }
  }
}

/**
 * Represents a variable stored relative to a procedure stack frame.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/LokaleVariable.java#L3|Original Java source code}
 */
class LokaleVariable extends Variable {
  /**
   * Stack offset relative to the active procedure frame.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/LokaleVariable.java#L4|Original Java source code}
   */
  protected offset: number

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param offset - Stack offset.
   */
  constructor(name: string, offset: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param länge - Optional array length.
   * @param offset - Stack offset.
   */
  constructor(name: string, länge: number, offset: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param zweiterWert - Scalar length or stack offset value.
   * @param offset - Optional stack offset.
   */
  constructor(name: string, zweiterWert: number, offset?: number) {
    if (offset === undefined) {
      super(name)
      this.offset = zweiterWert
    } else {
      super(name, zweiterWert)
      this.offset = offset
    }
  }

  /**
   * Returns the variable's stack offset.
   *
   * @returns The current stack offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/LokaleVariable.java#L16|Original Java source code}
   */
  OffsetGeben(): number {
    return this.offset
  }
}

/**
 * Represents a procedure or function parameter.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L3|Original Java source code}
 */
class Parameter extends LokaleVariable {
  /**
   * Whether this parameter is passed by reference.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L4|Original Java source code}
   */
  private istVarParamter: boolean

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param istVarParamter - Whether the parameter is passed by variable
   *   reference.
   */
  constructor(name: string, istVarParamter: boolean)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param länge - Optional array length.
   * @param istVarParamter - Whether the parameter is passed by variable
   *   reference.
   */
  constructor(name: string, länge: number, istVarParamter: boolean)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param längeOderVarParameter - Array length or variable-parameter flag.
   * @param istVarParamter - Optional whether the parameter is passed by
   *   variable reference.
   */
  constructor(
    name: string,
    längeOderVarParameter: number | boolean,
    istVarParamter?: boolean
  ) {
    if (typeof längeOderVarParameter === 'boolean') {
      super(name, 0)
      this.istVarParamter = längeOderVarParameter
    } else {
      super(name, längeOderVarParameter, 0)
      this.istVarParamter = istVarParamter ?? false
    }
  }

  /**
   * Returns whether this parameter is a variable parameter.
   *
   * @returns `true` if the parameter is passed by reference; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L16|Original Java source code}
   */
  IstVarParam(): boolean {
    return this.istVarParamter
  }

  /**
   * Sets the parameter offset within the procedure frame.
   *
   * @param offset - Stack offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L20|Original Java source code}
   */
  OffsetSetzen(offset: number): void {
    this.offset = offset
  }
}

/**
 * Represents a procedure or function and its formal parameters.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L5|Original Java source code}
 */
class Prozedur extends Bezeichner {
  /**
   * Formal parameters of this procedure or function.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L7|Original Java source code}
   */
  private parameter: Parameter[] = []

  /**
   * Combined storage length of the formal parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L8|Original Java source code}
   */
  private parameterLänge = 0

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param istFunktion - Whether the identifier represents a function.
   */
  constructor(
    name: string,
    private istFunktion: boolean
  ) {
    super(name)
  }

  /**
   * Returns whether this identifier represents a function.
   *
   * @returns `true` if the identifier represents a function; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L17|Original Java source code}
   */
  IstFunktion(): boolean {
    return this.istFunktion
  }

  /**
   * Appends a formal parameter and updates its total storage length.
   *
   * @param parameter - Formal procedure or function parameter.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L21|Original Java source code}
   */
  ParameterAnfügen(parameter: Parameter): void {
    this.parameter.push(parameter)
    this.parameterLänge +=
      !parameter.IstVarParam() && parameter.IstFeld()
        ? parameter.FeldlängeGeben()
        : 1
  }

  /**
   * Returns the formal parameter list.
   *
   * @returns The formal parameter list.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L26|Original Java source code}
   */
  ParameterGeben(): Parameter[] {
    return this.parameter
  }

  /**
   * Returns the combined storage length of all parameters.
   *
   * @returns The combined storage length of all formal parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L30|Original Java source code}
   */
  ParameterLängeGeben(): number {
    return this.parameterLänge
  }
}

/**
 * Tracks the procedure stack offset during assembly.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L3|Original Java source code}
 */
class StackVerwaltung {
  /**
   * Current stack offset used by local and temporary allocations.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L4|Original Java source code}
   */
  private offset = 0

  /**
   * Decreases the stack offset, usually when reserving storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L6|Original Java source code}
   */
  Dekrementieren(): void /**
   * Decrease the current stack offset..
   *
   * @param anzahl - Number of stack positions to adjust.
   */

  /**
   * Decrease the current stack offset..
   *
   * @param anzahl - Number of stack positions to adjust.
   */
  Dekrementieren(anzahl: number): void /**
   * Decrease the current stack offset..
   *
   * @param anzahl - Optional number of stack positions to adjust.
   */

  /**
   * Decrease the current stack offset..
   *
   * @param anzahl - Optional number of stack positions to adjust.
   */
  Dekrementieren(anzahl = 1): void {
    this.offset -= anzahl
  }

  /**
   * Increases the stack offset, usually when releasing storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L10|Original Java source code}
   */
  Inkrementieren(): void /**
   * Increase the current stack offset..
   *
   * @param anzahl - Number of stack positions to adjust.
   */

  /**
   * Increase the current stack offset..
   *
   * @param anzahl - Number of stack positions to adjust.
   */
  Inkrementieren(anzahl: number): void /**
   * Increase the current stack offset..
   *
   * @param anzahl - Optional number of stack positions to adjust.
   */

  /**
   * Increase the current stack offset..
   *
   * @param anzahl - Optional number of stack positions to adjust.
   */
  Inkrementieren(anzahl = 1): void {
    this.offset += anzahl
  }

  /**
   * Returns the current stack offset.
   *
   * @returns The current stack offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L22|Original Java source code}
   */
  OffsetGeben(): number {
    return this.offset
  }

  /**
   * Allocates storage for a new variable and returns its negative offset.
   *
   * @param anzahl - Number of stack positions to adjust.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L26|Original Java source code}
   */
  OffsetFürNeueVariableGeben(anzahl: number): number {
    this.offset -= anzahl
    return this.offset
  }
}

/**
 * Base representation of a value storage location used during expression
 * parsing.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L3|Original Java source code}
 */
abstract class Ablage {
  /**
   * Create the initialized object.
   *
   * @param stack - Stack offset manager.
   * @param feldlänge - Array storage length.
   */
  protected constructor(
    /**
     * Stack manager used to calculate stack-relative addresses.
     *
     * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L4|Original Java source code}
     */
    protected stack: StackVerwaltung | null,

    /**
     * Array length, or `-1` for a scalar value.
     *
     * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L5|Original Java source code}
     */
    protected feldlänge: number
  ) {}

  /**
   * Returns whether this storage location represents an array.
   *
   * @returns `true` if the value represents an array; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L12|Original Java source code}
   */
  IstFeld(): boolean {
    return this.feldlänge >= 0
  }

  /**
   * Returns the array length or `-1` for a scalar value.
   *
   * @returns The array length, or `-1` for a scalar value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L16|Original Java source code}
   */
  FeldlängeGeben(): number {
    return this.feldlänge
  }

  /**
   * Loads this storage location into the accumulator.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L20|Original Java source code}
   */
  abstract Laden(ausgabe: AssemblerText): void

  /**
   * Applies an operation using this storage location.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L22|Original Java source code}
   */
  abstract Operation(ausgabe: AssemblerText, befehl: string): void

  /**
   * Loads or adds this storage location's address.
   *
   * @param ausgabe - Assembler text collector.
   * @param addieren - Whether to add the address instead of loading it.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L24|Original Java source code}
   */
  abstract AdresseLaden(ausgabe: AssemblerText, addieren: boolean): void

  /**
   * Releases temporary storage associated with this location, if any.
   *
   * @param _ausgabe - Value supplied for `_ausgabe`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L26|Original Java source code}
   */
  AblageFreigeben(_ausgabe: AssemblerText): void {}

  /**
   * Allocates temporary stack storage and returns its storage location.
   *
   * @param ausgabe - Assembler text collector.
   * @param stack - Stack offset manager.
   * @param indirekt - Whether indirect addressing is used.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L29|Original Java source code}
   */
  static HilfsplatzAnlagen(
    ausgabe: AssemblerText,
    stack: StackVerwaltung,
    indirekt: boolean
  ): Ablage {
    ausgabe.BefehlEintragen(null, 'PUSH', null)
    return new AblageStackHilf(stack, indirekt, -1)
  }

  /**
   * Resolves the appropriate storage location for a variable.
   *
   * @param variable - Value supplied for `variable`.
   * @param stack - Stack offset manager.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L34|Original Java source code}
   */
  static AblageFürVariableGeben(
    variable: Variable,
    stack: StackVerwaltung
  ): Ablage {
    if (variable instanceof Parameter) {
      return new AblageStack(
        stack,
        variable.OffsetGeben(),
        variable.IstVarParam(),
        variable.FeldlängeGeben()
      )
    }
    if (variable instanceof LokaleVariable) {
      return new AblageStack(
        stack,
        variable.OffsetGeben(),
        false,
        variable.FeldlängeGeben()
      )
    }
    return new AblageGlobal(variable.NamenGeben(), variable.FeldlängeGeben())
  }
}

/**
 * Represents a value currently held in the machine accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L3|Original Java source code}
 */
class AblageGeladen extends Ablage {
  /**
   * Creates a storage location for an already loaded accumulator value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L4|Original Java source code}
   */
  constructor() {
    super(null, -1)
  }

  /**
   * No load instruction is needed for an already loaded value.
   *
   * @param _ausgabe - Value supplied for `_ausgabe`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L9|Original Java source code}
   */
  Laden(_ausgabe: AssemblerText): void {}

  /**
   * Emits an accumulator operation for the loaded value.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L13|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}ill`, null)
  }

  /**
   * Emits an address-load instruction for the accumulator representation.
   *
   * @param ausgabe - Assembler text collector.
   * @param _addieren - Value supplied for `_addieren`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L18|Original Java source code}
   */
  AdresseLaden(ausgabe: AssemblerText, _addieren: boolean): void {
    ausgabe.BefehlEintragen(null, 'ill', null)
  }
}

/**
 * Represents a value stored in global memory.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L3|Original Java source code}
 */
class AblageGlobal extends Ablage {
  /**
   * Creates a storage location for a globally named value.
   *
   * @param name - Identifier name.
   * @param feldlänge - Array storage length.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L6|Original Java source code}
   */
  constructor(
    /**
     * Global symbol name.
     *
     * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L4|Original Java source code}
     */
    private name: string,
    feldlänge: number
  ) {
    super(null, feldlänge)
  }

  /**
   * Loads the global value into the accumulator.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L12|Original Java source code}
   */
  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOAD', this.name)
  }

  /**
   * Applies an operation using the global value.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L17|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, befehl, this.name)
  }

  /**
   * Loads or adds the address of the global value.
   *
   * @param ausgabe - Assembler text collector.
   * @param addieren - Whether to add the address instead of loading it.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L22|Original Java source code}
   */
  AdresseLaden(ausgabe: AssemblerText, addieren: boolean): void {
    ausgabe.BefehlEintragen(null, addieren ? 'ADD' : 'LOAD', `$${this.name}`)
  }
}

/**
 * Represents an integer constant storage location.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L3|Original Java source code}
 */
class AblageKonstante extends Ablage {
  /**
   * Creates a constant storage location.
   *
   * @param wert - Numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L6|Original Java source code}
   */
  constructor(private wert: number) {
    super(null, -1)
  }

  /**
   * Emits an immediate load instruction.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L12|Original Java source code}
   */
  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOADI', `${this.wert}`)
  }

  /**
   * Emits an immediate form of the operation.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L17|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}I`, `${this.wert}`)
  }

  /**
   * Constant values have no address that can be loaded.
   *
   * @param ausgabe - Assembler text collector.
   * @param _addieren - Value supplied for `_addieren`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L22|Original Java source code}
   */
  AdresseLaden(ausgabe: AssemblerText, _addieren: boolean): void {
    ausgabe.BefehlEintragen(null, 'ILL', '')
  }
}

/**
 * Represents a value stored relative to the stack pointer.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L3|Original Java source code}
 */
class AblageStack extends Ablage {
  /**
   * Creates a stack-relative storage location.
   *
   * @param stack - Stack offset manager.
   * @param offset - Stack offset.
   * @param indirekt - Whether indirect addressing is used.
   * @param feldlänge - Array storage length.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L7|Original Java source code}
   */
  constructor(
    stack: StackVerwaltung,
    protected offset: number,
    private indirekt: boolean,
    feldlänge: number
  ) {
    super(stack, feldlänge)
  }

  /**
   * Builds the address string relative to the stack pointer.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L13|Original Java source code}
   */
  private AdressteilGeben(): string {
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    return `${this.indirekt ? '@' : ''}${this.offset - stack.OffsetGeben()}(SP)`
  }

  /**
   * Loads the stack value into the accumulator.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L18|Original Java source code}
   */
  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOAD', this.AdressteilGeben())
  }

  /**
   * Applies an operation using the stack value.
   *
   * @param ausgabe - Assembler text collector.
   * @param befehl - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L23|Original Java source code}
   */
  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, befehl, this.AdressteilGeben())
  }

  /**
   * Loads or adds the stack address, respecting indirect addressing.
   *
   * @param ausgabe - Assembler text collector.
   * @param addieren - Whether to add the address instead of loading it.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L28|Original Java source code}
   */
  AdresseLaden(ausgabe: AssemblerText, addieren: boolean): void {
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    ausgabe.BefehlEintragen(
      null,
      addieren ? 'ADD' : 'LOAD',
      `${this.indirekt ? '' : '$'}${this.offset - stack.OffsetGeben()}(SP)`
    )
  }
}

/**
 * Represents temporary stack storage allocated for expression evaluation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L3|Original Java source code}
 */
class AblageStackHilf extends AblageStack {
  /**
   * Allocates temporary stack storage and creates its location.
   *
   * @param stack - Stack offset manager.
   * @param indirekt - Whether indirect addressing is used.
   * @param feldlänge - Array storage length.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L4|Original Java source code}
   */
  constructor(stack: StackVerwaltung, indirekt: boolean, feldlänge: number) {
    super(stack, stack.OffsetFürNeueVariableGeben(1), indirekt, feldlänge)
  }

  /**
   * Releases temporary stack storage and restores the stack offset.
   *
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L9|Original Java source code}
   */
  AblageFreigeben(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'REL', '$1')
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    stack.Inkrementieren()
  }
}

/**
 * Holds reserved keyword names and their scanner token values.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L5|Original Java source code}
 */
class TextToken {
  /**
   * Singleton text-token instance.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L7|Original Java source code}
   */
  private static dasObjekt = new TextToken()

  /**
   * Maps reserved words to their numeric token values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L6|Original Java source code}
   */
  private tokentabelle = new Map<string, number>([
    ['PROGRAM', 10],
    ['BEGIN', 11],
    ['END', 12],
    ['VAR', 13],
    ['IF', 14],
    ['THEN', 15],
    ['ELSE', 16],
    ['WHILE', 17],
    ['DO', 18],
    ['REPEAT', 19],
    ['UNTIL', 20],
    ['FOR', 21],
    ['TO', 22],
    ['BY', 23],
    ['PROCEDURE', 102],
    ['FUNCTION', 103],
    ['RETURN', 104]
  ])

  /**
   * Create the initialized object.
   */
  private constructor() {}

  /**
   * Returns the shared token table instance.
   *
   * @returns The resulting `TextToken` value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L29|Original Java source code}
   */
  static TokenlisteGeben(): TextToken {
    return TextToken.dasObjekt
  }

  /**
   * Checks whether a name is a keyword allowed in the active parser mode.
   *
   * @param name - Identifier name.
   * @param erweitert - Whether extended Mini language syntax is enabled.
   *
   * @returns `true` if the name is an allowed reserved keyword; otherwise
   *   `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L33|Original Java source code}
   */
  BezeichnerTesten(name: string, erweitert: boolean): boolean {
    const wert = this.tokentabelle.get(name)
    return wert !== undefined && (erweitert || wert < 102)
  }

  /**
   * Returns the numeric value of a reserved keyword.
   *
   * @param name - Identifier name.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L37|Original Java source code}
   */
  TokenwertGeben(name: string): number {
    const wert = this.tokentabelle.get(name)
    if (wert === undefined) {
      throw new Error(`Unbekanntes Schlüsselwort: ${name}`)
    }
    return wert
  }
}

/**
 * Lexically scans Minimaschine source text into tokens.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L3|Original Java source code}
 */
class Scanner {
  /**
   * Token constants representing source positions and language symbols.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L4|Original Java source code}
   */
  static readonly eof = 0
  static readonly illegal = 1
  static readonly bezeichner = 2
  static readonly zahl = 3
  static readonly program_token = 10
  static readonly begin_token = 11
  static readonly end_token = 12
  static readonly var_token = 13
  static readonly if_token = 14
  static readonly then_token = 15
  static readonly else_token = 16
  static readonly while_token = 17
  static readonly do_token = 18
  static readonly repeat_token = 19
  static readonly until_token = 20
  static readonly for_token = 21
  static readonly to_token = 22
  static readonly by_token = 23
  static readonly strichpunkt = 30
  static readonly punkt = 31
  static readonly komma = 32
  static readonly zuweisung = 33
  static readonly plus = 34
  static readonly minus = 35
  static readonly mal = 36
  static readonly geteilt = 37
  static readonly rest = 38
  static readonly gleich = 39
  static readonly ungleich = 40
  static readonly kleiner = 41
  static readonly kleinergleich = 42
  static readonly größer = 43
  static readonly größergleich = 44
  static readonly klammerauf = 45
  static readonly klammerzu = 46
  static readonly eckigeauf = 100
  static readonly eckigezu = 101
  static readonly proc_token = 102
  static readonly func_token = 103
  static readonly return_token = 104

  /**
   * Current character index in the source text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L45|Original Java source code}
   */
  private pos = 0

  /**
   * Current source line number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L46|Original Java source code}
   */
  private zeile = 1

  /**
   * Character currently being examined.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L47|Original Java source code}
   */
  private ch = '\0'

  /**
   * Numeric value of the most recently scanned integer.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L48|Original Java source code}
   */
  private zahlenwert = 0

  /**
   * Text of the most recently scanned identifier or keyword.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L49|Original Java source code}
   */
  private name = ''

  /**
   * Creates a scanner and advances to the first source character.
   *
   * @param quelle - Source text to parse.
   * @param erweitert - Whether extended Mini language syntax is enabled.
   * @param ausgabe - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L53|Original Java source code}
   */
  constructor(
    private quelle: string,
    private erweitert: boolean,
    private ausgabe: AssemblerText
  ) {
    this.NächstesZeichen()
  }

  /**
   * Advances to the next character and tracks line comments.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L62|Original Java source code}
   */
  private NächstesZeichen(): void {
    if (this.pos < this.quelle.length) {
      this.ch = this.quelle[this.pos++]
      if (this.ch === '\n') {
        this.zeile++
        this.ausgabe.BefehlEintragen(`#Zeile ${this.zeile}`, null, null)
      }
    } else {
      this.ch = '\0'
    }
  }

  /**
   * Scans an identifier or reserved keyword.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L74|Original Java source code}
   */
  private Bezeichner(): number {
    const start = this.pos - 1
    let länge = 0
    while (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      ('0' <= this.ch && this.ch <= '9') ||
      this.ch === '_' ||
      this.ch === '$'
    ) {
      länge++
      this.NächstesZeichen()
    }
    this.name = this.quelle.substring(start, start + länge)
    const token = TextToken.TokenlisteGeben()
    return token.BezeichnerTesten(this.name, this.erweitert)
      ? token.TokenwertGeben(this.name)
      : Scanner.bezeichner
  }

  /**
   * Skips a parenthesized Mini language comment.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L90|Original Java source code}
   */
  private Kommentar(): void {
    while (this.ch !== '\0') {
      this.NächstesZeichen()
      if ((this.ch as string) === '*') {
        this.NächstesZeichen()
        if ((this.ch as string) === ')') {
          this.NächstesZeichen()
          return
        }
      }
    }
  }

  /**
   * Scans a decimal integer.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L103|Original Java source code}
   */
  private Zahl(): void {
    this.zahlenwert = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.zahlenwert = this.zahlenwert * 10 + Number.parseInt(this.ch, 10)
      this.NächstesZeichen()
    }
  }

  /**
   * Scans and returns the next source token.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L112|Original Java source code}
   */
  NächstesToken(): number {
    while (
      this.ch === ' ' ||
      this.ch === '\t' ||
      this.ch === '\r' ||
      this.ch === '\n'
    ) {
      this.NächstesZeichen()
    }
    if (this.ch === '\0') {
      this.NächstesZeichen()
      return Scanner.eof
    }
    if (this.ch === ';') {
      this.NächstesZeichen()
      return Scanner.strichpunkt
    }
    if (this.ch === '.') {
      this.NächstesZeichen()
      return Scanner.punkt
    }
    if (this.ch === ',') {
      this.NächstesZeichen()
      return Scanner.komma
    }
    if (this.ch === ':') {
      this.NächstesZeichen()
      if ((this.ch as string) === '=') {
        this.NächstesZeichen()
        return Scanner.zuweisung
      }
      return Scanner.illegal
    }
    if (this.ch === '+') {
      this.NächstesZeichen()
      return Scanner.plus
    }
    if (this.ch === '-') {
      this.NächstesZeichen()
      return Scanner.minus
    }
    if (this.ch === '*') {
      this.NächstesZeichen()
      return Scanner.mal
    }
    if (this.ch === '/') {
      this.NächstesZeichen()
      return Scanner.geteilt
    }
    if (this.ch === '%') {
      this.NächstesZeichen()
      return Scanner.rest
    }
    if ((this.ch as string) === '=') {
      this.NächstesZeichen()
      return Scanner.gleich
    }
    if (this.ch === '<') {
      this.NächstesZeichen()
      if ((this.ch as string) === '=') {
        this.NächstesZeichen()
        return Scanner.kleinergleich
      }
      if ((this.ch as string) === '>') {
        this.NächstesZeichen()
        return Scanner.ungleich
      }
      return Scanner.kleiner
    }
    if (this.ch === '>') {
      this.NächstesZeichen()
      if ((this.ch as string) === '=') {
        this.NächstesZeichen()
        return Scanner.größergleich
      }
      return Scanner.größer
    }
    if (this.ch === '(') {
      this.NächstesZeichen()
      if ((this.ch as string) === '*') {
        this.Kommentar()
        return this.NächstesToken()
      }
      return Scanner.klammerauf
    }
    if (this.ch === ')') {
      this.NächstesZeichen()
      return Scanner.klammerzu
    }
    if (this.ch === '[') {
      this.NächstesZeichen()
      return this.erweitert ? Scanner.eckigeauf : Scanner.illegal
    }
    if (this.ch === ']') {
      this.NächstesZeichen()
      return this.erweitert ? Scanner.eckigezu : Scanner.illegal
    }
    if ('0' <= this.ch && this.ch <= '9') {
      this.Zahl()
      return Scanner.zahl
    }
    if (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      this.ch === '_' ||
      this.ch === '$'
    ) {
      return this.Bezeichner()
    }
    return Scanner.illegal
  }

  /**
   * Returns the identifier or keyword text of the current token.
   *
   * @returns The current identifier or keyword text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L221|Original Java source code}
   */
  BezeichnerGeben(): string {
    return this.name
  }

  /**
   * Returns the numeric value of the current number token.
   *
   * @returns The numeric value of the current number token.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L225|Original Java source code}
   */
  ZahlGeben(): number {
    return this.zahlenwert
  }

  /**
   * Returns the current source position.
   *
   * @returns The current zero-based source position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L229|Original Java source code}
   */
  PositionGeben(): number {
    return this.pos
  }

  /**
   * Returns the current source line number.
   *
   * @returns The current one-based source line number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L233|Original Java source code}
   */
  ZeileGeben(): number {
    return this.zeile
  }
}

/**
 * Common infrastructure for parsing the simple and extended Mini language.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L5|Original Java source code}
 */
abstract class Parser {
  /**
   * Scanner that supplies source tokens.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L6|Original Java source code}
   */
  protected scanner: Scanner
  /**
   * Token currently being parsed.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L8|Original Java source code}
   */
  protected aktToken: number
  /**
   * Name declared for the parsed program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L9|Original Java source code}
   */
  protected programmname = ''
  /**
   * Assembler output collected during parsing.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L10|Original Java source code}
   */
  protected ausgabe = new AssemblerText()

  /**
   * Initializes the scanner and reads the first token.
   *
   * @param quelle - Source text to parse.
   * @param fehler - Error manager used to record parser errors.
   * @param erweitert - Whether extended Mini language syntax is enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L12|Original Java source code}
   */
  constructor(
    quelle: string,
    protected fehler: ErrorManager,
    erweitert: boolean
  ) {
    this.scanner = new Scanner(quelle, erweitert, this.ausgabe)
    this.aktToken = this.scanner.NächstesToken()
  }

  /**
   * Parses source text and returns generated assembler code.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L19|Original Java source code}
   */
  abstract Parse(): string

  /**
   * Reports a parser error at the scanner's current position.
   *
   * @param meldung - Value supplied for `meldung`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L9|Original Java source code}
   */
  protected FehlerEintragen(meldung: string): void {
    this.fehler.addError(
      meldung,
      this.scanner.ZeileGeben(),
      this.scanner.PositionGeben()
    )
  }

  /**
   * Returns whether the current token can terminate a block.
   *
   * @returns `true` if the requested condition is satisfied; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L21|Original Java source code}
   */
  protected BlockendeTesten(): boolean {
    return (
      this.aktToken === Scanner.end_token ||
      this.aktToken === Scanner.else_token ||
      this.aktToken === Scanner.until_token
    )
  }

  /**
   * Skips tokens until a semicolon or end of input is reached.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L25|Original Java source code}
   */
  protected SkipBisStrichpunkt(): void {
    while (
      this.aktToken !== Scanner.strichpunkt &&
      this.aktToken !== Scanner.eof
    ) {
      this.aktToken = this.scanner.NächstesToken()
    }
  }
}

/**
 * Parses the basic Mini language and generates assembler code.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L6|Original Java source code}
 */
export class ParserEinfach extends Parser {
  /**
   * Names of variables declared in the simple program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L7|Original Java source code}
   */
  private variable = new Set<string>()

  /**
   * Number of temporary variables currently in use.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L8|Original Java source code}
   */
  private akthilfsplatz = 0

  /**
   * Maximum number of temporary variables required.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L9|Original Java source code}
   */
  private maxhilfsplatz = 0

  /**
   * Counter used to generate unique assembly labels.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L10|Original Java source code}
   */
  private markenNummer = 0

  /**
   * Creates a parser for the basic Mini language.
   *
   * @param quelle - Source text to parse.
   * @param fehler - Error manager used to record parser errors.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L12|Original Java source code}
   */
  constructor(quelle: string, fehler: ErrorManager) {
    super(quelle, fehler, false)
  }

  /**
   * Parses the complete source and returns generated assembler text.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L17|Original Java source code}
   */
  Parse(): string {
    this.Program()
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  /**
   * Parses a complete simple-language program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L23|Original Java source code}
   */
  private Program(): void {
    if (this.aktToken === Scanner.program_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Bezeichner erwartet')
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("';' erwartet")
      }

      if (this.aktToken === Scanner.var_token) {
        this.Variablenvereinbarung()
      }

      if (this.aktToken === Scanner.begin_token) {
        this.aktToken = this.scanner.NächstesToken()
        this.Block()
        if (this.aktToken === Scanner.end_token) {
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken === Scanner.bezeichner) {
            if (this.programmname !== this.scanner.BezeichnerGeben()) {
              this.FehlerEintragen('Programmname erwartet')
            }
            this.aktToken = this.scanner.NächstesToken()
            if (this.aktToken === Scanner.punkt) {
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken !== Scanner.eof) {
                this.FehlerEintragen('Unzulässige Zeichen am Programmende')
              }
            } else {
              this.FehlerEintragen("'.' erwartet")
            }
          } else {
            this.FehlerEintragen('Bezeichner erwartet')
          }
        } else {
          this.FehlerEintragen("'END' erwartet")
        }
      } else {
        this.FehlerEintragen("'BEGIN' erwartet")
      }
    } else {
      this.FehlerEintragen("'PROGRAM' erwartet")
    }
    this.ausgabe.BefehlEintragen(null, 'HOLD', null)
  }

  /**
   * Parses a variable declaration section.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L78|Original Java source code}
   */
  private Variablenvereinbarung(): void {
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken !== Scanner.bezeichner) {
      this.FehlerEintragen('Bezeichner erwartet')
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
      return
    }

    do {
      const name = this.scanner.BezeichnerGeben()
      if (this.variable.has(name)) {
        this.FehlerEintragen('Bezeichner schon vereinbart')
      } else {
        this.variable.add(name)
      }
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.komma) {
        this.aktToken = this.scanner.NächstesToken()
      }
    } while (this.aktToken === Scanner.bezeichner)

    if (this.aktToken === Scanner.strichpunkt) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("';' erwartet")
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  /**
   * Parses a sequence of statements until the block end.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L109|Original Java source code}
   */
  private Block(): void {
    while (!this.BlockendeTesten() && this.aktToken !== Scanner.eof) {
      if (this.aktToken === Scanner.bezeichner) {
        this.Zuweisung()
      } else if (this.aktToken === Scanner.if_token) {
        this.BedingteAnweisung()
      } else if (this.aktToken === Scanner.while_token) {
        this.WiederholungEingang()
      } else if (this.aktToken === Scanner.for_token) {
        this.WiederholungZaehl()
      } else if (this.aktToken === Scanner.repeat_token) {
        this.WiederholungEnde()
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (!this.BlockendeTesten()) {
        this.FehlerEintragen("';' erwartet")
        if (
          this.aktToken !== Scanner.bezeichner &&
          this.aktToken !== Scanner.if_token &&
          this.aktToken !== Scanner.while_token &&
          this.aktToken !== Scanner.for_token &&
          this.aktToken !== Scanner.repeat_token
        ) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
    }
  }

  /**
   * Parses an assignment statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L134|Original Java source code}
   */
  private Zuweisung(): void {
    const name = this.scanner.BezeichnerGeben()
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken !== Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }

    const attribut = this.AusdruckStrich()
    attribut.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'STORE', name)
  }

  /**
   * Parses addition and subtraction expressions.
   *
   * @returns The expression attribute representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L151|Original Java source code}
   */
  private AusdruckStrich(): Attribut {
    let negativ = false
    if (this.aktToken === Scanner.plus) {
      this.aktToken = this.scanner.NächstesToken()
    } else if (this.aktToken === Scanner.minus) {
      this.aktToken = this.scanner.NächstesToken()
      negativ = true
    }

    let attribut = this.AusdruckPunkt()
    if (negativ) {
      let freigeben = 0
      if (attribut instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben = 1
      }
      this.ausgabe.BefehlEintragen(null, 'LOADI', '0')
      attribut.Operation(this.ausgabe, 'SUB')
      attribut = new AttributGeladen()
      this.akthilfsplatz -= freigeben
    }

    while (this.aktToken === Scanner.plus || this.aktToken === Scanner.minus) {
      const befehl = this.aktToken === Scanner.plus ? 'ADD' : 'SUB'
      let freigeben = 0
      if (attribut instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben = 1
      }

      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.AusdruckPunkt()
      if (rechts instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        rechts = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben++
      }
      attribut.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      attribut = new AttributGeladen()
      this.akthilfsplatz -= freigeben
    }
    return attribut
  }

  /**
   * Parses multiplication, division, and remainder expressions.
   *
   * @returns The expression attribute representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L222|Original Java source code}
   */
  private AusdruckPunkt(): Attribut {
    let attribut = this.Faktor()
    while (
      this.aktToken === Scanner.mal ||
      this.aktToken === Scanner.geteilt ||
      this.aktToken === Scanner.rest
    ) {
      const befehl =
        this.aktToken === Scanner.mal
          ? 'MUL'
          : this.aktToken === Scanner.geteilt
            ? 'DIV'
            : 'MOD'
      let freigeben = 0
      if (attribut instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben = 1
      }

      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.Faktor()
      if (rechts instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        rechts = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben++
      }

      attribut.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      attribut = new AttributGeladen()
      this.akthilfsplatz -= freigeben
    }
    return attribut
  }

  /**
   * Parses an expression factor.
   *
   * @returns The expression attribute representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L269|Original Java source code}
   */
  private Faktor(): Attribut {
    if (this.aktToken === Scanner.bezeichner) {
      const attribut = new AttributVariable(this.scanner.BezeichnerGeben())
      this.aktToken = this.scanner.NächstesToken()
      return attribut
    }
    if (this.aktToken === Scanner.zahl) {
      const attribut = new AttributKonstant(this.scanner.ZahlGeben())
      this.aktToken = this.scanner.NächstesToken()
      return attribut
    }
    if (this.aktToken === Scanner.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      const attribut = this.AusdruckStrich()
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
        if (!this.BlockendeTesten() && this.aktToken !== Scanner.strichpunkt) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
      return attribut
    }

    this.FehlerEintragen("Bezeichner, Zahl oder '(' erwartet")
    const attribut = new AttributKonstant(0)
    if (!this.BlockendeTesten()) {
      this.aktToken = this.scanner.NächstesToken()
    }
    return attribut
  }

  /**
   * Parses a comparison and emits its conditional branch.
   *
   * @param marke - Optional assembler label.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L299|Original Java source code}
   */
  private Bedingung(marke: number): void {
    let attribut = this.AusdruckStrich()
    let sprung = ''
    if (this.aktToken === Scanner.gleich) {
      sprung = 'JMPNZ'
    } else if (this.aktToken === Scanner.ungleich) {
      sprung = 'JMPZ'
    } else if (this.aktToken === Scanner.kleiner) {
      sprung = 'JMPNN'
    } else if (this.aktToken === Scanner.kleinergleich) {
      sprung = 'JMPP'
    } else if (this.aktToken === Scanner.größer) {
      sprung = 'JMPNP'
    } else if (this.aktToken === Scanner.größergleich) {
      sprung = 'JMPN'
    } else {
      this.FehlerEintragen("'=', '<>', '>', '>=', '<' oder '<=' erwartet")
    }

    let freigeben = 0
    if (attribut instanceof AttributGeladen) {
      this.akthilfsplatz++
      this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
      this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
      attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
      freigeben = 1
    }
    this.aktToken = this.scanner.NächstesToken()
    let rechts = this.AusdruckStrich()
    if (rechts instanceof AttributGeladen) {
      this.akthilfsplatz++
      this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
      this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
      rechts = new AttributVariable(`hi$${this.akthilfsplatz}`)
      freigeben++
    }
    attribut.Laden(this.ausgabe)
    rechts.Operation(this.ausgabe, 'CMP')
    this.akthilfsplatz -= freigeben
    this.ausgabe.BefehlEintragen(null, sprung, `M$${marke}`)
  }

  /**
   * Parses an `IF` statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L349|Original Java source code}
   */
  private BedingteAnweisung(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke1)
    if (this.aktToken === Scanner.then_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'THEN' erwartet")
    }
    this.Block()
    if (this.aktToken === Scanner.else_token) {
      this.aktToken = this.scanner.NächstesToken()
      this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke2}`)
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
      this.Block()
      this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    } else {
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    }
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  /**
   * Parses a `WHILE` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L378|Original Java source code}
   */
  private WiederholungEingang(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke2)
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }
    this.Block()
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  /**
   * Parses a `REPEAT` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L400|Original Java source code}
   */
  private WiederholungEnde(): void {
    const marke = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Block()
    if (this.aktToken === Scanner.until_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'UNTIL' erwartet")
    }
    this.Bedingung(marke)
  }

  /**
   * Parses a counted `FOR` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L414|Original Java source code}
   */
  private WiederholungZaehl(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.akthilfsplatz++
    this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
    const hilfsname = `hi$${this.akthilfsplatz}`
    this.aktToken = this.scanner.NächstesToken()
    let name: string
    if (this.aktToken === Scanner.bezeichner) {
      name = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen('Bezeichner erwartet')
      name = 'dummy'
    }
    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken !== Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    let attribut = this.AusdruckStrich()
    attribut.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'STORE', name)
    if (this.aktToken === Scanner.to_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'TO' erwartet")
    }
    attribut = this.AusdruckStrich()
    attribut.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'STORE', hilfsname)

    let schrittweite: number
    if (this.aktToken === Scanner.by_token) {
      this.aktToken = this.scanner.NächstesToken()
      let negativ = false
      if (this.aktToken === Scanner.plus) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (this.aktToken === Scanner.minus) {
        this.aktToken = this.scanner.NächstesToken()
        negativ = true
      }
      if (this.aktToken === Scanner.zahl) {
        schrittweite = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Zahl erwartet')
        schrittweite = 1
      }
      if (negativ) {
        schrittweite = -schrittweite
      }
      if (schrittweite === 0) {
        this.FehlerEintragen('Die Schrittweite darf nicht 0 sein')
        schrittweite = 1
      }
    } else {
      schrittweite = 1
    }
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }

    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    this.ausgabe.BefehlEintragen(null, 'LOAD', name)
    this.ausgabe.BefehlEintragen(null, 'CMP', hilfsname)
    this.ausgabe.BefehlEintragen(
      null,
      schrittweite > 0 ? 'JMPP' : 'JMPN',
      `M$${marke2}`
    )
    this.Block()
    this.ausgabe.BefehlEintragen(null, 'LOAD', name)
    this.ausgabe.BefehlEintragen(null, 'ADDI', `${schrittweite}`)
    this.ausgabe.BefehlEintragen(null, 'JMPV', `M$${marke2}`)
    this.ausgabe.BefehlEintragen(null, 'STORE', name)
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
    this.akthilfsplatz--
  }

  /**
   * Emits declarations for program variables and temporary storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L516|Original Java source code}
   */
  private VariableAusgeben(): void {
    for (const variable of this.variable) {
      this.ausgabe.BefehlEintragen(variable, 'WORD', '0')
    }
    for (let nummer = 1; nummer <= this.maxhilfsplatz; nummer++) {
      this.ausgabe.BefehlEintragen(`hi$${nummer}`, 'WORD', '0')
    }
  }
}

/**
 * Parses the extended Mini language, including arrays, procedures, functions,
 * parameters, and local variables.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L7|Original Java source code}
 */
export class ParserErweitert extends Parser {
  /**
   * Globally declared identifiers, including variables and procedures.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L8|Original Java source code}
   */
  private globaleBezeichner = new Map<string, Bezeichner>()

  /**
   * Identifiers declared in the current procedure scope.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L9|Original Java source code}
   */
  private lokaleBezeichner = new Map<string, Bezeichner>()

  /**
   * Stack manager for the current procedure scope.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L10|Original Java source code}
   */
  private stack = new StackVerwaltung()

  /**
   * Counter used to generate unique assembly labels.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L11|Original Java source code}
   */
  private markenNummer = 0

  /**
   * Name of the procedure currently being parsed.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L12|Original Java source code}
   */
  private prozedurname: string | null = null

  /**
   * Whether the current procedure declaration is a function.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L13|Original Java source code}
   */
  private istFunktion = false

  /**
   * Creates a parser for the extended Mini language.
   *
   * @param quelle - Source text to parse.
   * @param fehler - Error manager used to record parser errors.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L15|Original Java source code}
   */
  constructor(quelle: string, fehler: ErrorManager) {
    super(quelle, fehler, true)
  }

  /**
   * Parses the complete source and returns generated assembler text.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L23|Original Java source code}
   */
  Parse(): string {
    this.Program()
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  /**
   * Finds an identifier in local or global scope.
   *
   * @param name - Identifier name.
   *
   * @returns The resolved identifier, or `null` if it was not found.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L29|Original Java source code}
   */
  private BezeichnerSuchen(name: string): Bezeichner | null {
    const lokal = this.lokaleBezeichner.get(name)
    if (lokal !== undefined) {
      return lokal
    }
    const global = this.globaleBezeichner.get(name)
    if (global !== undefined) {
      return global
    }
    this.FehlerEintragen(`Bezeichner nicht gefunden: ${name}`)
    return null
  }

  /**
   * Parses a complete extended-language program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L42|Original Java source code}
   */
  private Program(): void {
    let prozedurVorhanden = false
    if (this.aktToken === Scanner.program_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Bezeichner erwartet')
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("';' erwartet")
      }

      while (this.aktToken === Scanner.var_token) {
        this.Variablenvereinbarung(null)
      }

      while (
        this.aktToken === Scanner.func_token ||
        this.aktToken === Scanner.proc_token
      ) {
        if (!prozedurVorhanden) {
          prozedurVorhanden = true
          this.ausgabe.BefehlEintragen(
            null,
            'JMP',
            `${this.programmname}$Start`
          )
        }
        this.Prozedurvereinbarung()
      }
      if (prozedurVorhanden) {
        this.ausgabe.BefehlEintragen(`${this.programmname}$Start`, null, null)
      }

      if (this.aktToken === Scanner.begin_token) {
        this.aktToken = this.scanner.NächstesToken()
        this.Block()
        if (this.aktToken === Scanner.end_token) {
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken === Scanner.bezeichner) {
            if (this.programmname !== this.scanner.BezeichnerGeben()) {
              this.FehlerEintragen('Programmname erwartet')
            }
            this.aktToken = this.scanner.NächstesToken()
            if (this.aktToken === Scanner.punkt) {
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken !== Scanner.eof) {
                this.FehlerEintragen('Unzulässige Zeichen am Programmende')
              }
            } else {
              this.FehlerEintragen("'.' erwartet")
            }
          } else {
            this.FehlerEintragen('Bezeichner erwartet')
          }
        } else {
          this.FehlerEintragen("'END' erwartet")
        }
      } else {
        this.FehlerEintragen("'BEGIN' erwartet")
      }
    } else {
      this.FehlerEintragen("'PROGRAM' erwartet")
    }
    this.ausgabe.BefehlEintragen(`${this.programmname}$Ende`, 'HOLD', null)
  }

  /**
   * Parses a global or procedure-local variable declaration.
   *
   * @param stack - Stack offset manager.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L109|Original Java source code}
   */
  private Variablenvereinbarung(stack: StackVerwaltung | null): void {
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken !== Scanner.bezeichner) {
      this.FehlerEintragen('Bezeichner erwartet')
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
      return
    }

    do {
      const name = this.scanner.BezeichnerGeben()
      if (
        (stack === null && this.globaleBezeichner.has(name)) ||
        (stack !== null && this.lokaleBezeichner.has(name))
      ) {
        this.FehlerEintragen('Bezeichner schon vereinbart')
      }
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.eckigeauf) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken === Scanner.zahl) {
          let länge = this.scanner.ZahlGeben()
          if (länge <= 0) {
            this.FehlerEintragen('Feldlänge muss größer 0 sein.')
            länge = 1
          }
          if (stack === null) {
            this.globaleBezeichner.set(name, new GlobaleVariable(name, länge))
          } else {
            this.lokaleBezeichner.set(
              name,
              new LokaleVariable(
                name,
                länge,
                stack.OffsetFürNeueVariableGeben(länge)
              )
            )
          }
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('Zahl erwartet')
        }
        if (this.aktToken === Scanner.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('] erwartet')
        }
      } else if (stack === null) {
        this.globaleBezeichner.set(name, new GlobaleVariable(name))
      } else {
        this.lokaleBezeichner.set(
          name,
          new LokaleVariable(name, stack.OffsetFürNeueVariableGeben(1))
        )
      }

      if (this.aktToken === Scanner.komma) {
        this.aktToken = this.scanner.NächstesToken()
      }
    } while (this.aktToken === Scanner.bezeichner)

    if (this.aktToken === Scanner.strichpunkt) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("';' erwartet")
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  /**
   * Parses one formal parameter and assigns its stack offset.
   *
   * @param prozedur - Procedure or function whose parameters or call is being
   *   processed.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L169|Original Java source code}
   */
  private ParamterVereinbarung(prozedur: Prozedur): number {
    let istVarParamter = false
    if (this.aktToken === Scanner.var_token) {
      istVarParamter = true
      this.aktToken = this.scanner.NächstesToken()
    }

    let parameter: Parameter
    if (this.aktToken !== Scanner.bezeichner) {
      this.FehlerEintragen('Bezeichner erwartet')
      this.aktToken = this.scanner.NächstesToken()
      parameter = new Parameter('Dummy', istVarParamter)
    } else {
      const name = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.eckigeauf) {
        this.aktToken = this.scanner.NächstesToken()
        let länge: number
        if (this.aktToken === Scanner.zahl) {
          länge = this.scanner.ZahlGeben()
          if (länge <= 0) {
            this.FehlerEintragen('Feldlänge muss größer 0 sein.')
            länge = 1
          }
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('Zahl erwartet')
          länge = 1
        }
        if (this.aktToken === Scanner.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('] erwartet')
        }
        parameter = new Parameter(name, länge, istVarParamter)
      } else {
        parameter = new Parameter(name, istVarParamter)
      }
    }

    prozedur.ParameterAnfügen(parameter)
    if (this.aktToken === Scanner.komma) {
      this.aktToken = this.scanner.NächstesToken()
      const offset = this.ParamterVereinbarung(prozedur)
      parameter.OffsetSetzen(offset + 1)
      return !istVarParamter && parameter.IstFeld()
        ? offset + parameter.FeldlängeGeben()
        : offset + 1
    }
    parameter.OffsetSetzen(1)
    return !istVarParamter && parameter.IstFeld()
      ? parameter.FeldlängeGeben()
      : 1
  }

  /**
   * Parses a procedure or function declaration.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L224|Original Java source code}
   */
  private Prozedurvereinbarung(): void {
    const alterStack = this.stack
    this.stack = new StackVerwaltung()
    this.istFunktion = this.aktToken === Scanner.func_token
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken === Scanner.bezeichner) {
      this.prozedurname = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen('Bezeichner erwartet')
      this.prozedurname = 'Dummy'
    }

    if (this.globaleBezeichner.has(this.prozedurname)) {
      this.FehlerEintragen('Bezeichner schon vereinbart')
    }
    const prozedur = new Prozedur(this.prozedurname, this.istFunktion)
    this.globaleBezeichner.set(this.prozedurname, prozedur)
    if (this.aktToken === Scanner.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken !== Scanner.klammerzu) {
        this.ParamterVereinbarung(prozedur)
      }
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
        this.SkipBisStrichpunkt()
      }
    } else {
      this.FehlerEintragen("'(' erwartet")
    }

    if (this.aktToken === Scanner.strichpunkt) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("';' erwartet")
    }
    for (const parameter of prozedur.ParameterGeben()) {
      this.lokaleBezeichner.set(parameter.NamenGeben(), parameter)
    }
    while (this.aktToken === Scanner.var_token) {
      this.Variablenvereinbarung(this.stack)
    }

    const lokaleLänge = -this.stack.OffsetGeben()
    if (lokaleLänge > 0) {
      this.ausgabe.BefehlEintragen(this.prozedurname, 'RSV', `$${lokaleLänge}`)
    } else {
      this.ausgabe.BefehlEintragen(this.prozedurname, null, null)
    }

    if (this.aktToken === Scanner.begin_token) {
      this.aktToken = this.scanner.NächstesToken()
      this.Block()
      if (this.aktToken === Scanner.end_token) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken === Scanner.bezeichner) {
          if (this.prozedurname !== this.scanner.BezeichnerGeben()) {
            this.FehlerEintragen('Prozedurname erwartet')
          }
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken === Scanner.strichpunkt) {
            this.aktToken = this.scanner.NächstesToken()
          } else {
            this.FehlerEintragen("';' erwartet")
          }
        } else {
          this.FehlerEintragen('Bezeichner erwartet')
        }
      } else {
        this.FehlerEintragen("'END' erwartet")
      }
    } else {
      this.FehlerEintragen("'BEGIN' erwartet")
    }

    if (lokaleLänge > 0) {
      this.ausgabe.BefehlEintragen(
        `${this.prozedurname}$Ende`,
        'REL',
        `$${lokaleLänge}`
      )
      this.ausgabe.BefehlEintragen(null, 'RTS', null)
    } else {
      this.ausgabe.BefehlEintragen(`${this.prozedurname}$Ende`, 'RTS', null)
    }
    this.stack = alterStack
    this.lokaleBezeichner.clear()
    this.prozedurname = null
  }

  /**
   * Parses a statement block until its block end.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L318|Original Java source code}
   */
  private Block(): void {
    while (!this.BlockendeTesten() && this.aktToken !== Scanner.eof) {
      if (this.aktToken === Scanner.bezeichner) {
        const bezeichner = this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken === Scanner.klammerauf) {
          this.aktToken = this.scanner.NächstesToken()
          this.Prozeduraufruf(bezeichner)
        } else {
          this.Zuweisung(bezeichner)
        }
      } else if (this.aktToken === Scanner.if_token) {
        this.BedingteAnweisung()
      } else if (this.aktToken === Scanner.while_token) {
        this.WiederholungEingang()
      } else if (this.aktToken === Scanner.for_token) {
        this.WiederholungZaehl()
      } else if (this.aktToken === Scanner.repeat_token) {
        this.WiederholungEnde()
      } else if (this.aktToken === Scanner.return_token) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.istFunktion) {
          if (this.aktToken === Scanner.strichpunkt) {
            this.FehlerEintragen('Funktionsergebnis erwartet')
          } else {
            const ablage = this.AusdruckStrich()
            ablage.Laden(this.ausgabe)
          }
        } else if (this.aktToken !== Scanner.strichpunkt) {
          this.FehlerEintragen('Ausdruck nach RETURN nicht erlaubt')
        }
        this.ausgabe.BefehlEintragen(
          null,
          'JMP',
          this.prozedurname === null
            ? `${this.programmname}$Ende`
            : `${this.prozedurname}$Ende`
        )
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (!this.BlockendeTesten()) {
        this.FehlerEintragen("';' erwartet")
        if (
          this.aktToken !== Scanner.bezeichner &&
          this.aktToken !== Scanner.if_token &&
          this.aktToken !== Scanner.while_token &&
          this.aktToken !== Scanner.for_token &&
          this.aktToken !== Scanner.repeat_token
        ) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
    }
  }

  /**
   * Parses and pushes actual procedure or function parameters.
   *
   * @param prozedur - Procedure or function whose parameters or call is being
   *   processed.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L368|Original Java source code}
   */
  private ParameterSetzen(prozedur: Prozedur): void {
    const parameter = prozedur.ParameterGeben()
    let parameterIndex = 0
    let aktuellerParameter = parameter[parameterIndex]

    while (true) {
      if (aktuellerParameter === undefined) {
        this.FehlerEintragen('Mehr aktuelle als formale Paramter')
      }

      const bezeichner =
        this.aktToken === Scanner.bezeichner
          ? this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
          : null
      let ablage = this.AusdruckStrich()
      if (aktuellerParameter?.IstVarParam()) {
        if (
          !(ablage instanceof AblageGlobal) &&
          !(ablage instanceof AblageStack)
        ) {
          this.FehlerEintragen('Variable erwartet')
        } else if (aktuellerParameter.IstFeld() && !ablage.IstFeld()) {
          this.FehlerEintragen('Feld erwartet')
        } else if (!aktuellerParameter.IstFeld() && ablage.IstFeld()) {
          this.FehlerEintragen('Einfachen Wert erwartet')
        } else if (
          aktuellerParameter.IstFeld() &&
          ablage.IstFeld() &&
          bezeichner instanceof Variable &&
          aktuellerParameter.FeldlängeGeben() !== bezeichner.FeldlängeGeben()
        ) {
          this.FehlerEintragen('Felder haben unterschiedliche Längen')
        }
        ablage.AdresseLaden(this.ausgabe, false)
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        this.stack.Dekrementieren()
      } else if (aktuellerParameter?.IstFeld()) {
        if (!ablage.IstFeld()) {
          this.FehlerEintragen('Einfachen Wert erwartet')
        } else if (
          bezeichner instanceof Variable &&
          aktuellerParameter.FeldlängeGeben() !== bezeichner.FeldlängeGeben()
        ) {
          this.FehlerEintragen('Felder haben unterschiedliche Längen')
        }

        this.ausgabe.BefehlEintragen(
          null,
          'RSV',
          `$${aktuellerParameter.FeldlängeGeben()}`
        )
        this.stack.Dekrementieren(aktuellerParameter.FeldlängeGeben())
        this.ausgabe.BefehlEintragen(null, 'LOAD', '$0(SP)')
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        new AblageStackHilf(
          this.stack,
          true,
          aktuellerParameter.FeldlängeGeben()
        )
        ablage.AdresseLaden(this.ausgabe, false)
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        new AblageStackHilf(
          this.stack,
          true,
          aktuellerParameter.FeldlängeGeben()
        )
        for (
          let index = 0;
          index < aktuellerParameter.FeldlängeGeben();
          index++
        ) {
          this.ausgabe.BefehlEintragen(null, 'LOAD', '@0(SP)')
          this.ausgabe.BefehlEintragen(null, 'STORE', '@1(SP)')
          if (index !== aktuellerParameter.FeldlängeGeben() - 1) {
            this.ausgabe.BefehlEintragen(null, 'LOAD', '1(SP)')
            this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
            this.ausgabe.BefehlEintragen(null, 'STORE', '1(SP)')
            this.ausgabe.BefehlEintragen(null, 'LOAD', '0(SP)')
            this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
            this.ausgabe.BefehlEintragen(null, 'STORE', '0(SP)')
          }
        }
        this.ausgabe.BefehlEintragen(null, 'REL', '$2')
        this.stack.Inkrementieren(2)
      } else {
        if (ablage.IstFeld()) {
          this.FehlerEintragen('Einfachen Wert erwartet')
        }
        ablage.Laden(this.ausgabe)
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        this.stack.Dekrementieren()
      }

      if (this.aktToken !== Scanner.komma) {
        if (parameterIndex < parameter.length - 1) {
          this.FehlerEintragen('Mehr formale als aktuelle Paramter')
        }
        return
      }
      this.aktToken = this.scanner.NächstesToken()
      parameterIndex++
      aktuellerParameter = parameter[parameterIndex]
    }
  }

  /**
   * Parses a procedure or function call.
   *
   * @param bezeichner - Resolved identifier.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L451|Original Java source code}
   */
  private Prozeduraufruf(bezeichner: Bezeichner | null): void {
    let prozedur: Prozedur
    if (bezeichner === null) {
      this.FehlerEintragen('Unbekannte Variable')
      prozedur = new Prozedur('Dummy', false)
    } else if (!(bezeichner instanceof Prozedur)) {
      this.FehlerEintragen('Prozedur / Funktion erwartet')
      prozedur = new Prozedur('Dummy', false)
    } else {
      prozedur = bezeichner
    }

    if (this.aktToken === Scanner.klammerzu) {
      if (prozedur.ParameterGeben().length !== 0) {
        this.FehlerEintragen('Parameter erwartet')
      }
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.ParameterSetzen(prozedur)
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
      }
    }

    this.ausgabe.BefehlEintragen(null, 'JSR', prozedur.NamenGeben())
    const parameterLänge = prozedur.ParameterLängeGeben()
    if (parameterLänge !== 0) {
      this.ausgabe.BefehlEintragen(null, 'REL', `$${parameterLänge}`)
      this.stack.Inkrementieren(parameterLänge)
    }
  }

  /**
   * Parses an assignment to a scalar or array variable.
   *
   * @param bezeichner - Resolved identifier.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L483|Original Java source code}
   */
  private Zuweisung(bezeichner: Bezeichner | null): void {
    let variable: Variable
    if (bezeichner === null) {
      this.FehlerEintragen('Unbekannte Variable')
      variable = new GlobaleVariable(
        'Dummy',
        this.aktToken === Scanner.eckigeauf ? 1 : -1
      )
    } else if (!(bezeichner instanceof Variable)) {
      this.FehlerEintragen('Variable erwartet')
      variable = new GlobaleVariable(
        'Dummy',
        this.aktToken === Scanner.eckigeauf ? 1 : -1
      )
    } else {
      variable = bezeichner
    }

    let feldIndex = false
    let ziel = Ablage.AblageFürVariableGeben(variable, this.stack)
    if (this.aktToken === Scanner.eckigeauf) {
      feldIndex = true
      if (!variable.IstFeld()) {
        this.FehlerEintragen('Feldbezeichner erwartet')
      }
      this.aktToken = this.scanner.NächstesToken()
      const index = this.AusdruckStrich()
      index.Laden(this.ausgabe)
      index.AblageFreigeben(this.ausgabe)
      ziel.AdresseLaden(this.ausgabe, true)
      ziel = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
      if (this.aktToken === Scanner.eckigezu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("']' erwartet")
      }
    }

    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken !== Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }

    let wert = this.AusdruckStrich()
    if (!feldIndex && variable.IstFeld()) {
      if (!wert.IstFeld()) {
        this.FehlerEintragen('Feld erwartet')
      } else if (variable.FeldlängeGeben() !== wert.FeldlängeGeben()) {
        this.FehlerEintragen('Felder müssen gleiche Länge haben')
      }
      wert.AdresseLaden(this.ausgabe, false)
      wert = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
      ziel.AdresseLaden(this.ausgabe, false)
      ziel = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
      for (let index = 0; index < variable.FeldlängeGeben(); index++) {
        this.ausgabe.BefehlEintragen(null, 'LOAD', '@1(SP)')
        this.ausgabe.BefehlEintragen(null, 'STORE', '@0(SP)')
        if (index !== variable.FeldlängeGeben() - 1) {
          this.ausgabe.BefehlEintragen(null, 'LOAD', '1(SP)')
          this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
          this.ausgabe.BefehlEintragen(null, 'STORE', '1(SP)')
          this.ausgabe.BefehlEintragen(null, 'LOAD', '0(SP)')
          this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
          this.ausgabe.BefehlEintragen(null, 'STORE', '0(SP)')
        }
      }
      this.ausgabe.BefehlEintragen(null, 'REL', '$2')
      this.stack.Inkrementieren(2)
    } else {
      if (wert.IstFeld()) {
        this.FehlerEintragen('einfachen Wert erwartet')
      }
      wert.Laden(this.ausgabe)
      wert.AblageFreigeben(this.ausgabe)
      ziel.Operation(this.ausgabe, 'STORE')
      ziel.AblageFreigeben(this.ausgabe)
    }
  }

  /**
   * Parses addition and subtraction expressions.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L563|Original Java source code}
   */
  private AusdruckStrich(): Ablage {
    let negativ = false
    if (this.aktToken === Scanner.plus) {
      this.aktToken = this.scanner.NächstesToken()
    } else if (this.aktToken === Scanner.minus) {
      this.aktToken = this.scanner.NächstesToken()
      negativ = true
    }

    let links = this.AusdruckPunkt()
    if (negativ) {
      if (links instanceof AblageGeladen) {
        links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      this.ausgabe.BefehlEintragen(null, 'LOADI', '0')
      links.Operation(this.ausgabe, 'SUB')
      links.AblageFreigeben(this.ausgabe)
      links = new AblageGeladen()
    }

    while (this.aktToken === Scanner.plus || this.aktToken === Scanner.minus) {
      const befehl = this.aktToken === Scanner.plus ? 'ADD' : 'SUB'
      if (links instanceof AblageGeladen) {
        links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.AusdruckPunkt()
      if (rechts instanceof AblageGeladen) {
        rechts = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      links.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      rechts.AblageFreigeben(this.ausgabe)
      links.AblageFreigeben(this.ausgabe)
      links = new AblageGeladen()
    }
    return links
  }

  /**
   * Parses multiplication, division, and remainder expressions.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L612|Original Java source code}
   */
  private AusdruckPunkt(): Ablage {
    let links = this.Faktor()
    while (
      this.aktToken === Scanner.mal ||
      this.aktToken === Scanner.geteilt ||
      this.aktToken === Scanner.rest
    ) {
      const befehl =
        this.aktToken === Scanner.mal
          ? 'MUL'
          : this.aktToken === Scanner.geteilt
            ? 'DIV'
            : 'MOD'
      if (links instanceof AblageGeladen) {
        links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.Faktor()
      if (rechts instanceof AblageGeladen) {
        rechts = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      links.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      rechts.AblageFreigeben(this.ausgabe)
      links.AblageFreigeben(this.ausgabe)
      links = new AblageGeladen()
    }
    return links
  }

  /**
   * Parses an expression factor.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L643|Original Java source code}
   */
  private Faktor(): Ablage {
    if (this.aktToken === Scanner.bezeichner) {
      const bezeichner = this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.klammerauf) {
        this.aktToken = this.scanner.NächstesToken()
        this.Prozeduraufruf(bezeichner)
        return new AblageGeladen()
      }
      let variable: Variable
      if (!(bezeichner instanceof Variable)) {
        this.FehlerEintragen('Variablenbezeichner erwartet')
        variable = new GlobaleVariable(
          'Dummy',
          this.aktToken === Scanner.eckigeauf ? 1 : -1
        )
      } else {
        variable = bezeichner
      }
      let ablage = Ablage.AblageFürVariableGeben(variable, this.stack)
      if (this.aktToken === Scanner.eckigeauf) {
        if (!variable.IstFeld()) {
          this.FehlerEintragen('Feldbezeichner erwartet')
        }
        this.aktToken = this.scanner.NächstesToken()
        const index = this.AusdruckStrich()
        index.Laden(this.ausgabe)
        index.AblageFreigeben(this.ausgabe)
        ablage.AdresseLaden(this.ausgabe, true)
        ablage = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
        if (this.aktToken === Scanner.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen("']' erwartet")
        }
      }
      return ablage
    }
    if (this.aktToken === Scanner.zahl) {
      const ablage = new AblageKonstante(this.scanner.ZahlGeben())
      this.aktToken = this.scanner.NächstesToken()
      return ablage
    }
    if (this.aktToken === Scanner.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      const ablage = this.AusdruckStrich()
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
        if (!this.BlockendeTesten() && this.aktToken !== Scanner.strichpunkt) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
      return ablage
    }
    this.FehlerEintragen("Bezeichner, Zahl oder '(' erwartet")
    const ablage = new AblageKonstante(0)
    if (!this.BlockendeTesten()) {
      this.aktToken = this.scanner.NächstesToken()
    }
    return ablage
  }

  /**
   * Parses a comparison and emits its conditional branch.
   *
   * @param marke - Optional assembler label.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L702|Original Java source code}
   */
  private Bedingung(marke: number): void {
    let links = this.AusdruckStrich()
    let sprung = ''
    if (this.aktToken === Scanner.gleich) {
      sprung = 'JMPNZ'
    } else if (this.aktToken === Scanner.ungleich) {
      sprung = 'JMPZ'
    } else if (this.aktToken === Scanner.kleiner) {
      sprung = 'JMPNN'
    } else if (this.aktToken === Scanner.kleinergleich) {
      sprung = 'JMPP'
    } else if (this.aktToken === Scanner.größer) {
      sprung = 'JMPNP'
    } else if (this.aktToken === Scanner.größergleich) {
      sprung = 'JMPN'
    } else {
      this.FehlerEintragen("'=', '<>', '>', '>=', '<' oder '<=' erwartet")
    }

    if (links instanceof AblageGeladen) {
      links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
    }
    this.aktToken = this.scanner.NächstesToken()
    let rechts = this.AusdruckStrich()
    if (rechts instanceof AblageGeladen) {
      rechts = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
    }
    links.Laden(this.ausgabe)
    rechts.Operation(this.ausgabe, 'CMP')
    rechts.AblageFreigeben(this.ausgabe)
    links.AblageFreigeben(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, sprung, `M$${marke}`)
  }

  /**
   * Parses an `IF` statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L738|Original Java source code}
   */
  private BedingteAnweisung(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke1)
    if (this.aktToken === Scanner.then_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'THEN' erwartet")
    }
    this.Block()
    if (this.aktToken === Scanner.else_token) {
      this.aktToken = this.scanner.NächstesToken()
      this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke2}`)
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
      this.Block()
      this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    } else {
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    }
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  /**
   * Parses a `WHILE` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L767|Original Java source code}
   */
  private WiederholungEingang(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke2)
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }
    this.Block()
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  /**
   * Parses a `REPEAT` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L789|Original Java source code}
   */
  private WiederholungEnde(): void {
    const marke = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Block()
    if (this.aktToken === Scanner.until_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'UNTIL' erwartet")
    }
    this.Bedingung(marke)
  }

  /**
   * Parses a counted `FOR` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L803|Original Java source code}
   */
  private WiederholungZaehl(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.aktToken = this.scanner.NächstesToken()
    let variable: Variable
    if (this.aktToken === Scanner.bezeichner) {
      const bezeichner = this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
      if (bezeichner === null) {
        this.FehlerEintragen('Unbekannte Variable')
        variable = new GlobaleVariable('Dummy')
      } else if (!(bezeichner instanceof Variable)) {
        this.FehlerEintragen('Variable erwartet')
        variable = new GlobaleVariable('Dummy')
      } else {
        variable = bezeichner
      }
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen('Bezeichner erwartet')
      variable = new GlobaleVariable('Dummy')
    }
    const ablage = Ablage.AblageFürVariableGeben(variable, this.stack)
    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken === Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    let wert = this.AusdruckStrich()
    wert.Laden(this.ausgabe)
    ablage.Operation(this.ausgabe, 'STORE')
    if (this.aktToken === Scanner.to_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'TO' erwartet")
    }
    wert = this.AusdruckStrich()
    wert.Laden(this.ausgabe)
    const grenze = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)

    let schrittweite: number
    if (this.aktToken === Scanner.by_token) {
      this.aktToken = this.scanner.NächstesToken()
      let negativ = false
      if (this.aktToken === Scanner.plus) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (this.aktToken === Scanner.minus) {
        this.aktToken = this.scanner.NächstesToken()
        negativ = true
      }
      if (this.aktToken === Scanner.zahl) {
        schrittweite = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Zahl erwartet')
        schrittweite = 1
      }
      if (negativ) {
        schrittweite = -schrittweite
      }
      if (schrittweite === 0) {
        this.FehlerEintragen('Die Schrittweite darf nicht 0 sein')
        schrittweite = 1
      }
    } else {
      schrittweite = 1
    }
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }

    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    ablage.Laden(this.ausgabe)
    grenze.Operation(this.ausgabe, 'CMP')
    this.ausgabe.BefehlEintragen(
      null,
      schrittweite > 0 ? 'JMPP' : 'JMPN',
      `M$${marke2}`
    )
    this.Block()
    ablage.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'ADDI', `${schrittweite}`)
    this.ausgabe.BefehlEintragen(null, 'JMPV', `M$${marke2}`)
    ablage.Operation(this.ausgabe, 'STORE')
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
    grenze.AblageFreigeben(this.ausgabe)
  }

  /**
   * Emits declarations for global variables and arrays.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L908|Original Java source code}
   */
  private VariableAusgeben(): void {
    for (const bezeichner of this.globaleBezeichner.values()) {
      if (bezeichner instanceof GlobaleVariable) {
        this.ausgabe.BefehlEintragen(bezeichner.NamenGeben(), 'WORD', '0')
        for (let index = 2; index <= bezeichner.FeldlängeGeben(); index++) {
          this.ausgabe.BefehlEintragen(null, 'WORD', '0')
        }
      }
    }
  }
}
