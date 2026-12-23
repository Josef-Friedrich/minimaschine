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
  private output = ''

  /**
   * Adds a label, instruction, and optional address to the assembler output.
   *
   * @param label - Optional assembler label.
   * @param instruction - Assembly instruction or operation name.
   * @param address - Optional assembler address.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L6|Original Java source code}
   */
  addInstruction(
    label: string | null,
    instruction: string | null,
    address: string | null
  ): void {
    let indented = false
    let text: string
    if (label !== null) {
      if (label.startsWith('#')) {
        text = label
        indented = true
      } else {
        text = `${label}:`
      }
    } else {
      text = ''
    }

    if (!indented) {
      text += '\t'
    }
    if (instruction !== null) {
      text += instruction
      if (address !== null) {
        text += `\t${address}`
      }
    }
    this.output += `${text}\n`
  }

  /**
   * Returns the complete generated assembler text.
   *
   * @returns The complete generated assembler text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L35|Original Java source code}
   */
  getAssemblerText(): string {
    return this.output
  }
}

/**
 * Represents an expression attribute that can load or operate on a value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L3|Original Java source code}
 */
abstract class Attribute {
  /**
   * Loads this expression attribute into the accumulator.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L4|Original Java source code}
   */
  abstract load(output: AssemblerText): void
  /**
   * Applies an operation and stores the result representation.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L6|Original Java source code}
   */
  abstract operate(output: AssemblerText, instruction: string): void
}

/**
 * Represents a value that is already in the machine accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L3|Original Java source code}
 */
class LoadedAttribute extends Attribute {
  /**
   * The value is already loaded, so no loading instruction is needed.
   *
   * @param _ausgabe - Value supplied for `_ausgabe`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L5|Original Java source code}
   */
  load(_output: AssemblerText): void {}

  /**
   * Emits an accumulator operation for the loaded value.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L9|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, `${instruction}ill`, null)
  }
}

/**
 * Represents an integer constant expression attribute.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L3|Original Java source code}
 */
class ConstantAttribute extends Attribute {
  /**
   * Creates an integer constant attribute.
   *
   * @param value - Numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L6|Original Java source code}
   */
  constructor(private value: number) {
    super()
  }

  /**
   * Emits an immediate load instruction.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L11|Original Java source code}
   */
  load(output: AssemblerText): void {
    output.addInstruction(null, 'LOADI', `${this.value}`)
  }

  /**
   * Emits an immediate form of the operation.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L16|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, `${instruction}I`, `${this.value}`)
  }
}

/**
 * Represents an expression attribute backed by a named variable.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L3|Original Java source code}
 */
class VariableAttribute extends Attribute {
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
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L11|Original Java source code}
   */
  load(output: AssemblerText): void {
    output.addInstruction(null, 'LOAD', this.name)
  }

  /**
   * Emits an operation using the named variable.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L16|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, instruction, this.name)
  }
}

/**
 * Base representation of a named identifier.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Bezeichner.java#L3|Original Java source code}
 */
class Identifier {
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
  getName(): string {
    return this.name
  }
}

/**
 * Describes a variable, optionally as an array with a fixed length.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L3|Original Java source code}
 */
class Variable extends Identifier {
  /**
   * The field length, or `-1` for a scalar variable.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L4|Original Java source code}
   */
  private length: number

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
   * @param length - Optional array length.
   */
  constructor(name: string, length: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param length - Optional array length.
   */
  constructor(name: string, length = -1) {
    super(name)
    this.length = length
  }

  /**
   * Returns whether this variable represents an array.
   *
   * @returns `true` if the value represents an array; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L16|Original Java source code}
   */
  isField(): boolean {
    return this.length > -1
  }

  /**
   * Returns the array length or `-1` for a scalar variable.
   *
   * @returns The array length, or `-1` for a scalar value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L20|Original Java source code}
   */
  getFieldLength(): number {
    return this.length
  }
}

/**
 * Represents a variable with global storage.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/GlobaleVariable.java#L3|Original Java source code}
 */
class GlobalVariable extends Variable {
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
   * @param length - Optional array length.
   */
  constructor(name: string, length: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param length - Optional array length.
   */
  constructor(name: string, length?: number) {
    if (length === undefined) {
      super(name)
    } else {
      super(name, length)
    }
  }
}

/**
 * Represents a variable stored relative to a procedure stack frame.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/LokaleVariable.java#L3|Original Java source code}
 */
class LocalVariable extends Variable {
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
   * @param length - Optional array length.
   * @param offset - Stack offset.
   */
  constructor(name: string, length: number, offset: number)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param secondValue - Scalar length or stack offset value.
   * @param offset - Optional stack offset.
   */
  constructor(name: string, secondValue: number, offset?: number) {
    if (offset === undefined) {
      super(name)
      this.offset = secondValue
    } else {
      super(name, secondValue)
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
  getOffset(): number {
    return this.offset
  }
}

/**
 * Represents a procedure or function parameter.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L3|Original Java source code}
 */
class Parameter extends LocalVariable {
  /**
   * Whether this parameter is passed by reference.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L4|Original Java source code}
   */
  private varParameter: boolean

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param isVarParameter - Whether the parameter is passed by variable
   *   reference.
   */
  constructor(name: string, isVarParameter: boolean)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param length - Optional array length.
   * @param isVarParameter - Whether the parameter is passed by variable
   *   reference.
   */
  constructor(name: string, length: number, isVarParameter: boolean)

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param lengthOrVarParameter - Array length or variable-parameter flag.
   * @param isVarParameter - Optional whether the parameter is passed by
   *   variable reference.
   */
  constructor(
    name: string,
    lengthOrVarParameter: number | boolean,
    isVarParameter?: boolean
  ) {
    if (typeof lengthOrVarParameter === 'boolean') {
      super(name, 0)
      this.varParameter = lengthOrVarParameter
    } else {
      super(name, lengthOrVarParameter, 0)
      this.varParameter = isVarParameter ?? false
    }
  }

  /**
   * Returns whether this parameter is a variable parameter.
   *
   * @returns `true` if the parameter is passed by reference; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L16|Original Java source code}
   */
  isVarParameter(): boolean {
    return this.varParameter
  }

  /**
   * Sets the parameter offset within the procedure frame.
   *
   * @param offset - Stack offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L20|Original Java source code}
   */
  setOffset(offset: number): void {
    this.offset = offset
  }
}

/**
 * Represents a procedure or function and its formal parameters.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L5|Original Java source code}
 */
class Procedure extends Identifier {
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
  private parameterCount = 0

  /**
   * Create the initialized object.
   *
   * @param name - Identifier name.
   * @param isFunction - Whether the identifier represents a function.
   */
  constructor(
    name: string,
    private functionFlag: boolean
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
  isFunction(): boolean {
    return this.functionFlag
  }

  /**
   * Appends a formal parameter and updates its total storage length.
   *
   * @param parameter - Formal procedure or function parameter.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L21|Original Java source code}
   */
  appendParameter(parameter: Parameter): void {
    this.parameter.push(parameter)
    this.parameterCount +=
      !parameter.isVarParameter() && parameter.isField()
        ? parameter.getFieldLength()
        : 1
  }

  /**
   * Returns the formal parameter list.
   *
   * @returns The formal parameter list.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L26|Original Java source code}
   */
  getParameters(): Parameter[] {
    return this.parameter
  }

  /**
   * Returns the combined storage length of all parameters.
   *
   * @returns The combined storage length of all formal parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L30|Original Java source code}
   */
  getParameterCount(): number {
    return this.parameterCount
  }
}

/**
 * Tracks the procedure stack offset during assembly.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L3|Original Java source code}
 */
class StackManager {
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
  decrement(): void /**
   * Decrease the current stack offset..
   *
   * @param count - Number of stack positions to adjust.
   */

  /**
   * Decrease the current stack offset..
   *
   * @param count - Number of stack positions to adjust.
   */
  decrement(count: number): void /**
   * Decrease the current stack offset..
   *
   * @param count - Optional number of stack positions to adjust.
   */

  /**
   * Decrease the current stack offset..
   *
   * @param count - Optional number of stack positions to adjust.
   */
  decrement(count = 1): void {
    this.offset -= count
  }

  /**
   * Increases the stack offset, usually when releasing storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L10|Original Java source code}
   */
  increment(): void /**
   * Increase the current stack offset..
   *
   * @param count - Number of stack positions to adjust.
   */

  /**
   * Increase the current stack offset..
   *
   * @param count - Number of stack positions to adjust.
   */
  increment(count: number): void /**
   * Increase the current stack offset..
   *
   * @param count - Optional number of stack positions to adjust.
   */

  /**
   * Increase the current stack offset..
   *
   * @param count - Optional number of stack positions to adjust.
   */
  increment(count = 1): void {
    this.offset += count
  }

  /**
   * Returns the current stack offset.
   *
   * @returns The current stack offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L22|Original Java source code}
   */
  getOffset(): number {
    return this.offset
  }

  /**
   * Allocates storage for a new variable and returns its negative offset.
   *
   * @param count - Number of stack positions to adjust.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L26|Original Java source code}
   */
  getOffsetForNewVariable(count: number): number {
    this.offset -= count
    return this.offset
  }
}

/**
 * Base representation of a value storage location used during expression
 * parsing.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L3|Original Java source code}
 */
abstract class Storage {
  /**
   * Create the initialized object.
   *
   * @param stack - Stack offset manager.
   * @param arrayLength - Array storage length.
   */
  protected constructor(
    /**
     * Stack manager used to calculate stack-relative addresses.
     *
     * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L4|Original Java source code}
     */
    protected stack: StackManager | null,

    /**
     * Array length, or `-1` for a scalar value.
     *
     * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L5|Original Java source code}
     */
    protected arrayLength: number
  ) {}

  /**
   * Returns whether this storage location represents an array.
   *
   * @returns `true` if the value represents an array; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L12|Original Java source code}
   */
  isField(): boolean {
    return this.arrayLength >= 0
  }

  /**
   * Returns the array length or `-1` for a scalar value.
   *
   * @returns The array length, or `-1` for a scalar value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L16|Original Java source code}
   */
  getFieldLength(): number {
    return this.arrayLength
  }

  /**
   * Loads this storage location into the accumulator.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L20|Original Java source code}
   */
  abstract load(output: AssemblerText): void

  /**
   * Applies an operation using this storage location.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L22|Original Java source code}
   */
  abstract operate(output: AssemblerText, instruction: string): void

  /**
   * Loads or adds this storage location's address.
   *
   * @param output - Assembler text collector.
   * @param add - Whether to add the address instead of loading it.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L24|Original Java source code}
   */
  abstract loadAddress(output: AssemblerText, add: boolean): void

  /**
   * Releases temporary storage associated with this location, if any.
   *
   * @param _ausgabe - Value supplied for `_ausgabe`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L26|Original Java source code}
   */
  releaseStorage(_output: AssemblerText): void {}

  /**
   * Allocates temporary stack storage and returns its storage location.
   *
   * @param output - Assembler text collector.
   * @param stack - Stack offset manager.
   * @param indirect - Whether indirect addressing is used.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L29|Original Java source code}
   */
  static allocateTemporary(
    output: AssemblerText,
    stack: StackManager,
    indirect: boolean
  ): Storage {
    output.addInstruction(null, 'PUSH', null)
    return new StackStorageHelper(stack, indirect, -1)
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
  static getStorageForVariable(
    variable: Variable,
    stack: StackManager
  ): Storage {
    if (variable instanceof Parameter) {
      return new StackStorage(
        stack,
        variable.getOffset(),
        variable.isVarParameter(),
        variable.getFieldLength()
      )
    }
    if (variable instanceof LocalVariable) {
      return new StackStorage(
        stack,
        variable.getOffset(),
        false,
        variable.getFieldLength()
      )
    }
    return new GlobalStorage(variable.getName(), variable.getFieldLength())
  }
}

/**
 * Represents a value currently held in the machine accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L3|Original Java source code}
 */
class LoadedStorage extends Storage {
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
  load(_output: AssemblerText): void {}

  /**
   * Emits an accumulator operation for the loaded value.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L13|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, `${instruction}ill`, null)
  }

  /**
   * Emits an address-load instruction for the accumulator representation.
   *
   * @param output - Assembler text collector.
   * @param _addieren - Value supplied for `_addieren`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L18|Original Java source code}
   */
  loadAddress(output: AssemblerText, _add: boolean): void {
    output.addInstruction(null, 'ill', null)
  }
}

/**
 * Represents a value stored in global memory.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L3|Original Java source code}
 */
class GlobalStorage extends Storage {
  /**
   * Creates a storage location for a globally named value.
   *
   * @param name - Identifier name.
   * @param arrayLength - Array storage length.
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
    arrayLength: number
  ) {
    super(null, arrayLength)
  }

  /**
   * Loads the global value into the accumulator.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L12|Original Java source code}
   */
  load(output: AssemblerText): void {
    output.addInstruction(null, 'LOAD', this.name)
  }

  /**
   * Applies an operation using the global value.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L17|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, instruction, this.name)
  }

  /**
   * Loads or adds the address of the global value.
   *
   * @param output - Assembler text collector.
   * @param add - Whether to add the address instead of loading it.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L22|Original Java source code}
   */
  loadAddress(output: AssemblerText, add: boolean): void {
    output.addInstruction(null, add ? 'ADD' : 'LOAD', `$${this.name}`)
  }
}

/**
 * Represents an integer constant storage location.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L3|Original Java source code}
 */
class ConstantStorage extends Storage {
  /**
   * Creates a constant storage location.
   *
   * @param value - Numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L6|Original Java source code}
   */
  constructor(private value: number) {
    super(null, -1)
  }

  /**
   * Emits an immediate load instruction.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L12|Original Java source code}
   */
  load(output: AssemblerText): void {
    output.addInstruction(null, 'LOADI', `${this.value}`)
  }

  /**
   * Emits an immediate form of the operation.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L17|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, `${instruction}I`, `${this.value}`)
  }

  /**
   * Constant values have no address that can be loaded.
   *
   * @param output - Assembler text collector.
   * @param _addieren - Value supplied for `_addieren`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L22|Original Java source code}
   */
  loadAddress(output: AssemblerText, _add: boolean): void {
    output.addInstruction(null, 'ILL', '')
  }
}

/**
 * Represents a value stored relative to the stack pointer.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L3|Original Java source code}
 */
class StackStorage extends Storage {
  /**
   * Creates a stack-relative storage location.
   *
   * @param stack - Stack offset manager.
   * @param offset - Stack offset.
   * @param indirect - Whether indirect addressing is used.
   * @param arrayLength - Array storage length.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L7|Original Java source code}
   */
  constructor(
    stack: StackManager,
    protected offset: number,
    private indirect: boolean,
    arrayLength: number
  ) {
    super(stack, arrayLength)
  }

  /**
   * Builds the address string relative to the stack pointer.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L13|Original Java source code}
   */
  private getAddressPart(): string {
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    return `${this.indirect ? '@' : ''}${this.offset - stack.getOffset()}(SP)`
  }

  /**
   * Loads the stack value into the accumulator.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L18|Original Java source code}
   */
  load(output: AssemblerText): void {
    output.addInstruction(null, 'LOAD', this.getAddressPart())
  }

  /**
   * Applies an operation using the stack value.
   *
   * @param output - Assembler text collector.
   * @param instruction - Assembly instruction or operation name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L23|Original Java source code}
   */
  operate(output: AssemblerText, instruction: string): void {
    output.addInstruction(null, instruction, this.getAddressPart())
  }

  /**
   * Loads or adds the stack address, respecting indirect addressing.
   *
   * @param output - Assembler text collector.
   * @param add - Whether to add the address instead of loading it.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L28|Original Java source code}
   */
  loadAddress(output: AssemblerText, add: boolean): void {
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    output.addInstruction(
      null,
      add ? 'ADD' : 'LOAD',
      `${this.indirect ? '' : '$'}${this.offset - stack.getOffset()}(SP)`
    )
  }
}

/**
 * Represents temporary stack storage allocated for expression evaluation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L3|Original Java source code}
 */
class StackStorageHelper extends StackStorage {
  /**
   * Allocates temporary stack storage and creates its location.
   *
   * @param stack - Stack offset manager.
   * @param indirect - Whether indirect addressing is used.
   * @param arrayLength - Array storage length.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L4|Original Java source code}
   */
  constructor(stack: StackManager, indirect: boolean, arrayLength: number) {
    super(stack, stack.getOffsetForNewVariable(1), indirect, arrayLength)
  }

  /**
   * Releases temporary stack storage and restores the stack offset.
   *
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L9|Original Java source code}
   */
  releaseStorage(output: AssemblerText): void {
    output.addInstruction(null, 'REL', '$1')
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    stack.increment()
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
  private static theObject = new TextToken()

  /**
   * Maps reserved words to their numeric token values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L6|Original Java source code}
   */
  private tokenTable = new Map<string, number>([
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
  static getTokenList(): TextToken {
    return TextToken.theObject
  }

  /**
   * Checks whether a name is a keyword allowed in the active parser mode.
   *
   * @param name - Identifier name.
   * @param extended - Whether extended Mini language syntax is enabled.
   *
   * @returns `true` if the name is an allowed reserved keyword; otherwise
   *   `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L33|Original Java source code}
   */
  isIdentifier(name: string, extended: boolean): boolean {
    const value = this.tokenTable.get(name)
    return value !== undefined && (extended || value < 102)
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
  getTokenValue(name: string): number {
    const value = this.tokenTable.get(name)
    if (value === undefined) {
      throw new Error(`Unbekanntes Schlüsselwort: ${name}`)
    }
    return value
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
  static readonly invalid = 1
  static readonly identifier = 2
  static readonly number = 3
  static readonly programToken = 10
  static readonly beginToken = 11
  static readonly endToken = 12
  static readonly varToken = 13
  static readonly ifToken = 14
  static readonly thenToken = 15
  static readonly elseToken = 16
  static readonly whileToken = 17
  static readonly doToken = 18
  static readonly repeatToken = 19
  static readonly untilToken = 20
  static readonly forToken = 21
  static readonly toToken = 22
  static readonly byToken = 23
  static readonly semicolon = 30
  static readonly dot = 31
  static readonly comma = 32
  static readonly assignment = 33
  static readonly plus = 34
  static readonly minus = 35
  static readonly times = 36
  static readonly divide = 37
  static readonly remainder = 38
  static readonly equal = 39
  static readonly notEqual = 40
  static readonly less = 41
  static readonly lessOrEqual = 42
  static readonly greater = 43
  static readonly greaterOrEqual = 44
  static readonly parenthesisOpen = 45
  static readonly parenthesisClose = 46
  static readonly squareBracketOpen = 100
  static readonly squareBracketClose = 101
  static readonly procedureToken = 102
  static readonly functionToken = 103
  static readonly returnToken = 104

  /**
   * Current character index in the source text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L45|Original Java source code}
   */
  private position = 0

  /**
   * Current source line number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L46|Original Java source code}
   */
  private line = 1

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
  private numericValue = 0

  /**
   * Text of the most recently scanned identifier or keyword.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L49|Original Java source code}
   */
  private name = ''

  /**
   * Creates a scanner and advances to the first source character.
   *
   * @param source - Source text to parse.
   * @param extended - Whether extended Mini language syntax is enabled.
   * @param output - Assembler text collector.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L53|Original Java source code}
   */
  constructor(
    private source: string,
    private extended: boolean,
    private output: AssemblerText
  ) {
    this.nextCharacter()
  }

  /**
   * Advances to the next character and tracks line comments.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L62|Original Java source code}
   */
  private nextCharacter(): void {
    if (this.position < this.source.length) {
      this.ch = this.source[this.position++]
      if (this.ch === '\n') {
        this.line++
        this.output.addInstruction(`#Zeile ${this.line}`, null, null)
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
  private Identifier(): number {
    const start = this.position - 1
    let length = 0
    while (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      ('0' <= this.ch && this.ch <= '9') ||
      this.ch === '_' ||
      this.ch === '$'
    ) {
      length++
      this.nextCharacter()
    }
    this.name = this.source.substring(start, start + length)
    const token = TextToken.getTokenList()
    return token.isIdentifier(this.name, this.extended)
      ? token.getTokenValue(this.name)
      : Scanner.identifier
  }

  /**
   * Skips a parenthesized Mini language comment.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L90|Original Java source code}
   */
  private Comment(): void {
    while (this.ch !== '\0') {
      this.nextCharacter()
      if ((this.ch as string) === '*') {
        this.nextCharacter()
        if ((this.ch as string) === ')') {
          this.nextCharacter()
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
    this.numericValue = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.numericValue = this.numericValue * 10 + Number.parseInt(this.ch, 10)
      this.nextCharacter()
    }
  }

  /**
   * Scans and returns the next source token.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L112|Original Java source code}
   */
  nextToken(): number {
    while (
      this.ch === ' ' ||
      this.ch === '\t' ||
      this.ch === '\r' ||
      this.ch === '\n'
    ) {
      this.nextCharacter()
    }
    if (this.ch === '\0') {
      this.nextCharacter()
      return Scanner.eof
    }
    if (this.ch === ';') {
      this.nextCharacter()
      return Scanner.semicolon
    }
    if (this.ch === '.') {
      this.nextCharacter()
      return Scanner.dot
    }
    if (this.ch === ',') {
      this.nextCharacter()
      return Scanner.comma
    }
    if (this.ch === ':') {
      this.nextCharacter()
      if ((this.ch as string) === '=') {
        this.nextCharacter()
        return Scanner.assignment
      }
      return Scanner.invalid
    }
    if (this.ch === '+') {
      this.nextCharacter()
      return Scanner.plus
    }
    if (this.ch === '-') {
      this.nextCharacter()
      return Scanner.minus
    }
    if (this.ch === '*') {
      this.nextCharacter()
      return Scanner.times
    }
    if (this.ch === '/') {
      this.nextCharacter()
      return Scanner.divide
    }
    if (this.ch === '%') {
      this.nextCharacter()
      return Scanner.remainder
    }
    if ((this.ch as string) === '=') {
      this.nextCharacter()
      return Scanner.equal
    }
    if (this.ch === '<') {
      this.nextCharacter()
      if ((this.ch as string) === '=') {
        this.nextCharacter()
        return Scanner.lessOrEqual
      }
      if ((this.ch as string) === '>') {
        this.nextCharacter()
        return Scanner.notEqual
      }
      return Scanner.less
    }
    if (this.ch === '>') {
      this.nextCharacter()
      if ((this.ch as string) === '=') {
        this.nextCharacter()
        return Scanner.greaterOrEqual
      }
      return Scanner.greater
    }
    if (this.ch === '(') {
      this.nextCharacter()
      if ((this.ch as string) === '*') {
        this.Comment()
        return this.nextToken()
      }
      return Scanner.parenthesisOpen
    }
    if (this.ch === ')') {
      this.nextCharacter()
      return Scanner.parenthesisClose
    }
    if (this.ch === '[') {
      this.nextCharacter()
      return this.extended ? Scanner.squareBracketOpen : Scanner.invalid
    }
    if (this.ch === ']') {
      this.nextCharacter()
      return this.extended ? Scanner.squareBracketClose : Scanner.invalid
    }
    if ('0' <= this.ch && this.ch <= '9') {
      this.Zahl()
      return Scanner.number
    }
    if (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      this.ch === '_' ||
      this.ch === '$'
    ) {
      return this.Identifier()
    }
    return Scanner.invalid
  }

  /**
   * Returns the identifier or keyword text of the current token.
   *
   * @returns The current identifier or keyword text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L221|Original Java source code}
   */
  getIdentifier(): string {
    return this.name
  }

  /**
   * Returns the numeric value of the current number token.
   *
   * @returns The numeric value of the current number token.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L225|Original Java source code}
   */
  getNumber(): number {
    return this.numericValue
  }

  /**
   * Returns the current source position.
   *
   * @returns The current zero-based source position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L229|Original Java source code}
   */
  getPosition(): number {
    return this.position
  }

  /**
   * Returns the current source line number.
   *
   * @returns The current one-based source line number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L233|Original Java source code}
   */
  getLine(): number {
    return this.line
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
  protected currentToken: number
  /**
   * Name declared for the parsed program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L9|Original Java source code}
   */
  protected programName = ''
  /**
   * Assembler output collected during parsing.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L10|Original Java source code}
   */
  protected output = new AssemblerText()

  /**
   * Initializes the scanner and reads the first token.
   *
   * @param source - Source text to parse.
   * @param errors - Error manager used to record parser errors.
   * @param extended - Whether extended Mini language syntax is enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L12|Original Java source code}
   */
  constructor(
    source: string,
    protected errors: ErrorManager,
    extended: boolean
  ) {
    this.scanner = new Scanner(source, extended, this.output)
    this.currentToken = this.scanner.nextToken()
  }

  /**
   * Parses source text and returns generated assembler code.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L19|Original Java source code}
   */
  abstract parse(): string

  /**
   * Reports a parser error at the scanner's current position.
   *
   * @param message - Value supplied for `meldung`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/FehlerVerwaltung.java#L9|Original Java source code}
   */
  protected addError(message: string): void {
    this.errors.addError(
      message,
      this.scanner.getLine(),
      this.scanner.getPosition()
    )
  }

  /**
   * Returns whether the current token can terminate a block.
   *
   * @returns `true` if the requested condition is satisfied; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L21|Original Java source code}
   */
  protected checkBlockEnd(): boolean {
    return (
      this.currentToken === Scanner.endToken ||
      this.currentToken === Scanner.elseToken ||
      this.currentToken === Scanner.untilToken
    )
  }

  /**
   * Skips tokens until a semicolon or end of input is reached.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L25|Original Java source code}
   */
  protected skipToSemicolon(): void {
    while (
      this.currentToken !== Scanner.semicolon &&
      this.currentToken !== Scanner.eof
    ) {
      this.currentToken = this.scanner.nextToken()
    }
  }
}

/**
 * Parses the basic Mini language and generates assembler code.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L6|Original Java source code}
 */
export class SimpleParser extends Parser {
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
  private currentHelperPosition = 0

  /**
   * Maximum number of temporary variables required.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L9|Original Java source code}
   */
  private maxHelperPosition = 0

  /**
   * Counter used to generate unique assembly labels.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L10|Original Java source code}
   */
  private labelNumber = 0

  /**
   * Creates a parser for the basic Mini language.
   *
   * @param source - Source text to parse.
   * @param errors - Error manager used to record parser errors.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L12|Original Java source code}
   */
  constructor(source: string, errors: ErrorManager) {
    super(source, errors, false)
  }

  /**
   * Parses the complete source and returns generated assembler text.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L17|Original Java source code}
   */
  parse(): string {
    this.Program()
    this.outputVariable()
    return this.output.getAssemblerText()
  }

  /**
   * Parses a complete simple-language program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L23|Original Java source code}
   */
  private Program(): void {
    if (this.currentToken === Scanner.programToken) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken === Scanner.identifier) {
        this.programName = this.scanner.getIdentifier()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError('Bezeichner erwartet')
      }

      if (this.currentToken === Scanner.semicolon) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("';' erwartet")
      }

      if (this.currentToken === Scanner.varToken) {
        this.VariableDeclaration()
      }

      if (this.currentToken === Scanner.beginToken) {
        this.currentToken = this.scanner.nextToken()
        this.Block()
        if (this.currentToken === Scanner.endToken) {
          this.currentToken = this.scanner.nextToken()
          if (this.currentToken === Scanner.identifier) {
            if (this.programName !== this.scanner.getIdentifier()) {
              this.addError('Programmname erwartet')
            }
            this.currentToken = this.scanner.nextToken()
            if (this.currentToken === Scanner.dot) {
              this.currentToken = this.scanner.nextToken()
              if (this.currentToken !== Scanner.eof) {
                this.addError('Unzulässige Zeichen am Programmende')
              }
            } else {
              this.addError("'.' erwartet")
            }
          } else {
            this.addError('Bezeichner erwartet')
          }
        } else {
          this.addError("'END' erwartet")
        }
      } else {
        this.addError("'BEGIN' erwartet")
      }
    } else {
      this.addError("'PROGRAM' erwartet")
    }
    this.output.addInstruction(null, 'HOLD', null)
  }

  /**
   * Parses a variable declaration section.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L78|Original Java source code}
   */
  private VariableDeclaration(): void {
    this.currentToken = this.scanner.nextToken()
    if (this.currentToken !== Scanner.identifier) {
      this.addError('Bezeichner erwartet')
      this.skipToSemicolon()
      this.currentToken = this.scanner.nextToken()
      return
    }

    do {
      const name = this.scanner.getIdentifier()
      if (this.variable.has(name)) {
        this.addError('Bezeichner schon vereinbart')
      } else {
        this.variable.add(name)
      }
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken === Scanner.comma) {
        this.currentToken = this.scanner.nextToken()
      }
    } while (this.currentToken === Scanner.identifier)

    if (this.currentToken === Scanner.semicolon) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("';' erwartet")
      this.skipToSemicolon()
      this.currentToken = this.scanner.nextToken()
    }
  }

  /**
   * Parses a sequence of statements until the block end.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L109|Original Java source code}
   */
  private Block(): void {
    while (!this.checkBlockEnd() && this.currentToken !== Scanner.eof) {
      if (this.currentToken === Scanner.identifier) {
        this.Assignment()
      } else if (this.currentToken === Scanner.ifToken) {
        this.ConditionalStatement()
      } else if (this.currentToken === Scanner.whileToken) {
        this.RepeatStart()
      } else if (this.currentToken === Scanner.forToken) {
        this.CountingLoop()
      } else if (this.currentToken === Scanner.repeatToken) {
        this.RepeatEnd()
      }

      if (this.currentToken === Scanner.semicolon) {
        this.currentToken = this.scanner.nextToken()
      } else if (!this.checkBlockEnd()) {
        this.addError("';' erwartet")
        if (
          this.currentToken !== Scanner.identifier &&
          this.currentToken !== Scanner.ifToken &&
          this.currentToken !== Scanner.whileToken &&
          this.currentToken !== Scanner.forToken &&
          this.currentToken !== Scanner.repeatToken
        ) {
          this.currentToken = this.scanner.nextToken()
        }
      }
    }
  }

  /**
   * Parses an assignment statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L134|Original Java source code}
   */
  private Assignment(): void {
    const name = this.scanner.getIdentifier()
    this.currentToken = this.scanner.nextToken()
    if (this.currentToken === Scanner.assignment) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("':=' erwartet")
      if (
        this.currentToken === Scanner.equal ||
        this.currentToken !== Scanner.invalid
      ) {
        this.currentToken = this.scanner.nextToken()
      }
    }

    const attribute = this.AdditiveExpression()
    attribute.load(this.output)
    this.output.addInstruction(null, 'STORE', name)
  }

  /**
   * Parses addition and subtraction expressions.
   *
   * @returns The expression attribute representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L151|Original Java source code}
   */
  private AdditiveExpression(): Attribute {
    let negative = false
    if (this.currentToken === Scanner.plus) {
      this.currentToken = this.scanner.nextToken()
    } else if (this.currentToken === Scanner.minus) {
      this.currentToken = this.scanner.nextToken()
      negative = true
    }

    let attribute = this.MultiplicativeExpression()
    if (negative) {
      let release = 0
      if (attribute instanceof LoadedAttribute) {
        this.currentHelperPosition++
        this.maxHelperPosition = Math.max(
          this.currentHelperPosition,
          this.maxHelperPosition
        )
        this.output.addInstruction(
          null,
          'STORE',
          `hi$${this.currentHelperPosition}`
        )
        attribute = new VariableAttribute(`hi$${this.currentHelperPosition}`)
        release = 1
      }
      this.output.addInstruction(null, 'LOADI', '0')
      attribute.operate(this.output, 'SUB')
      attribute = new LoadedAttribute()
      this.currentHelperPosition -= release
    }

    while (
      this.currentToken === Scanner.plus ||
      this.currentToken === Scanner.minus
    ) {
      const instruction = this.currentToken === Scanner.plus ? 'ADD' : 'SUB'
      let release = 0
      if (attribute instanceof LoadedAttribute) {
        this.currentHelperPosition++
        this.maxHelperPosition = Math.max(
          this.currentHelperPosition,
          this.maxHelperPosition
        )
        this.output.addInstruction(
          null,
          'STORE',
          `hi$${this.currentHelperPosition}`
        )
        attribute = new VariableAttribute(`hi$${this.currentHelperPosition}`)
        release = 1
      }

      this.currentToken = this.scanner.nextToken()
      let right = this.MultiplicativeExpression()
      if (right instanceof LoadedAttribute) {
        this.currentHelperPosition++
        this.maxHelperPosition = Math.max(
          this.currentHelperPosition,
          this.maxHelperPosition
        )
        this.output.addInstruction(
          null,
          'STORE',
          `hi$${this.currentHelperPosition}`
        )
        right = new VariableAttribute(`hi$${this.currentHelperPosition}`)
        release++
      }
      attribute.load(this.output)
      right.operate(this.output, instruction)
      attribute = new LoadedAttribute()
      this.currentHelperPosition -= release
    }
    return attribute
  }

  /**
   * Parses multiplication, division, and remainder expressions.
   *
   * @returns The expression attribute representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L222|Original Java source code}
   */
  private MultiplicativeExpression(): Attribute {
    let attribute = this.Factor()
    while (
      this.currentToken === Scanner.times ||
      this.currentToken === Scanner.divide ||
      this.currentToken === Scanner.remainder
    ) {
      const instruction =
        this.currentToken === Scanner.times
          ? 'MUL'
          : this.currentToken === Scanner.divide
            ? 'DIV'
            : 'MOD'
      let release = 0
      if (attribute instanceof LoadedAttribute) {
        this.currentHelperPosition++
        this.maxHelperPosition = Math.max(
          this.currentHelperPosition,
          this.maxHelperPosition
        )
        this.output.addInstruction(
          null,
          'STORE',
          `hi$${this.currentHelperPosition}`
        )
        attribute = new VariableAttribute(`hi$${this.currentHelperPosition}`)
        release = 1
      }

      this.currentToken = this.scanner.nextToken()
      let right = this.Factor()
      if (right instanceof LoadedAttribute) {
        this.currentHelperPosition++
        this.maxHelperPosition = Math.max(
          this.currentHelperPosition,
          this.maxHelperPosition
        )
        this.output.addInstruction(
          null,
          'STORE',
          `hi$${this.currentHelperPosition}`
        )
        right = new VariableAttribute(`hi$${this.currentHelperPosition}`)
        release++
      }

      attribute.load(this.output)
      right.operate(this.output, instruction)
      attribute = new LoadedAttribute()
      this.currentHelperPosition -= release
    }
    return attribute
  }

  /**
   * Parses an expression factor.
   *
   * @returns The expression attribute representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L269|Original Java source code}
   */
  private Factor(): Attribute {
    if (this.currentToken === Scanner.identifier) {
      const attribute = new VariableAttribute(this.scanner.getIdentifier())
      this.currentToken = this.scanner.nextToken()
      return attribute
    }
    if (this.currentToken === Scanner.number) {
      const attribute = new ConstantAttribute(this.scanner.getNumber())
      this.currentToken = this.scanner.nextToken()
      return attribute
    }
    if (this.currentToken === Scanner.parenthesisOpen) {
      this.currentToken = this.scanner.nextToken()
      const attribute = this.AdditiveExpression()
      if (this.currentToken === Scanner.parenthesisClose) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("')' erwartet")
        if (!this.checkBlockEnd() && this.currentToken !== Scanner.semicolon) {
          this.currentToken = this.scanner.nextToken()
        }
      }
      return attribute
    }

    this.addError("Bezeichner, Zahl oder '(' erwartet")
    const attribute = new ConstantAttribute(0)
    if (!this.checkBlockEnd()) {
      this.currentToken = this.scanner.nextToken()
    }
    return attribute
  }

  /**
   * Parses a comparison and emits its conditional branch.
   *
   * @param label - Optional assembler label.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L299|Original Java source code}
   */
  private Condition(label: number): void {
    let attribute = this.AdditiveExpression()
    let jump = ''
    if (this.currentToken === Scanner.equal) {
      jump = 'JMPNZ'
    } else if (this.currentToken === Scanner.notEqual) {
      jump = 'JMPZ'
    } else if (this.currentToken === Scanner.less) {
      jump = 'JMPNN'
    } else if (this.currentToken === Scanner.lessOrEqual) {
      jump = 'JMPP'
    } else if (this.currentToken === Scanner.greater) {
      jump = 'JMPNP'
    } else if (this.currentToken === Scanner.greaterOrEqual) {
      jump = 'JMPN'
    } else {
      this.addError("'=', '<>', '>', '>=', '<' oder '<=' erwartet")
    }

    let release = 0
    if (attribute instanceof LoadedAttribute) {
      this.currentHelperPosition++
      this.maxHelperPosition = Math.max(
        this.currentHelperPosition,
        this.maxHelperPosition
      )
      this.output.addInstruction(
        null,
        'STORE',
        `hi$${this.currentHelperPosition}`
      )
      attribute = new VariableAttribute(`hi$${this.currentHelperPosition}`)
      release = 1
    }
    this.currentToken = this.scanner.nextToken()
    let right = this.AdditiveExpression()
    if (right instanceof LoadedAttribute) {
      this.currentHelperPosition++
      this.maxHelperPosition = Math.max(
        this.currentHelperPosition,
        this.maxHelperPosition
      )
      this.output.addInstruction(
        null,
        'STORE',
        `hi$${this.currentHelperPosition}`
      )
      right = new VariableAttribute(`hi$${this.currentHelperPosition}`)
      release++
    }
    attribute.load(this.output)
    right.operate(this.output, 'CMP')
    this.currentHelperPosition -= release
    this.output.addInstruction(null, jump, `M$${label}`)
  }

  /**
   * Parses an `IF` statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L349|Original Java source code}
   */
  private ConditionalStatement(): void {
    const label1 = ++this.labelNumber
    const label2 = ++this.labelNumber
    this.currentToken = this.scanner.nextToken()
    this.Condition(label1)
    if (this.currentToken === Scanner.thenToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'THEN' erwartet")
    }
    this.Block()
    if (this.currentToken === Scanner.elseToken) {
      this.currentToken = this.scanner.nextToken()
      this.output.addInstruction(null, 'JMP', `M$${label2}`)
      this.output.addInstruction(`M$${label1}`, null, null)
      this.Block()
      this.output.addInstruction(`M$${label2}`, null, null)
    } else {
      this.output.addInstruction(`M$${label1}`, null, null)
    }
    if (this.currentToken === Scanner.endToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'END' erwartet")
    }
  }

  /**
   * Parses a `WHILE` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L378|Original Java source code}
   */
  private RepeatStart(): void {
    const label1 = ++this.labelNumber
    const label2 = ++this.labelNumber
    this.output.addInstruction(`M$${label1}`, null, null)
    this.currentToken = this.scanner.nextToken()
    this.Condition(label2)
    if (this.currentToken === Scanner.doToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'DO' erwartet")
    }
    this.Block()
    this.output.addInstruction(null, 'JMP', `M$${label1}`)
    this.output.addInstruction(`M$${label2}`, null, null)
    if (this.currentToken === Scanner.endToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'END' erwartet")
    }
  }

  /**
   * Parses a `REPEAT` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L400|Original Java source code}
   */
  private RepeatEnd(): void {
    const label = ++this.labelNumber
    this.output.addInstruction(`M$${label}`, null, null)
    this.currentToken = this.scanner.nextToken()
    this.Block()
    if (this.currentToken === Scanner.untilToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'UNTIL' erwartet")
    }
    this.Condition(label)
  }

  /**
   * Parses a counted `FOR` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L414|Original Java source code}
   */
  private CountingLoop(): void {
    const label1 = ++this.labelNumber
    const label2 = ++this.labelNumber
    this.currentHelperPosition++
    this.maxHelperPosition = Math.max(
      this.currentHelperPosition,
      this.maxHelperPosition
    )
    const helperName = `hi$${this.currentHelperPosition}`
    this.currentToken = this.scanner.nextToken()
    let name: string
    if (this.currentToken === Scanner.identifier) {
      name = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError('Bezeichner erwartet')
      name = 'dummy'
    }
    if (this.currentToken === Scanner.assignment) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("':=' erwartet")
      if (
        this.currentToken === Scanner.equal ||
        this.currentToken !== Scanner.invalid
      ) {
        this.currentToken = this.scanner.nextToken()
      }
    }
    let attribute = this.AdditiveExpression()
    attribute.load(this.output)
    this.output.addInstruction(null, 'STORE', name)
    if (this.currentToken === Scanner.toToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'TO' erwartet")
    }
    attribute = this.AdditiveExpression()
    attribute.load(this.output)
    this.output.addInstruction(null, 'STORE', helperName)

    let step: number
    if (this.currentToken === Scanner.byToken) {
      this.currentToken = this.scanner.nextToken()
      let negative = false
      if (this.currentToken === Scanner.plus) {
        this.currentToken = this.scanner.nextToken()
      } else if (this.currentToken === Scanner.minus) {
        this.currentToken = this.scanner.nextToken()
        negative = true
      }
      if (this.currentToken === Scanner.number) {
        step = this.scanner.getNumber()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError('Zahl erwartet')
        step = 1
      }
      if (negative) {
        step = -step
      }
      if (step === 0) {
        this.addError('Die Schrittweite darf nicht 0 sein')
        step = 1
      }
    } else {
      step = 1
    }
    if (this.currentToken === Scanner.doToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'DO' erwartet")
    }

    this.output.addInstruction(`M$${label1}`, null, null)
    this.output.addInstruction(null, 'LOAD', name)
    this.output.addInstruction(null, 'CMP', helperName)
    this.output.addInstruction(null, step > 0 ? 'JMPP' : 'JMPN', `M$${label2}`)
    this.Block()
    this.output.addInstruction(null, 'LOAD', name)
    this.output.addInstruction(null, 'ADDI', `${step}`)
    this.output.addInstruction(null, 'JMPV', `M$${label2}`)
    this.output.addInstruction(null, 'STORE', name)
    this.output.addInstruction(null, 'JMP', `M$${label1}`)
    this.output.addInstruction(`M$${label2}`, null, null)
    if (this.currentToken === Scanner.endToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'END' erwartet")
    }
    this.currentHelperPosition--
  }

  /**
   * Emits declarations for program variables and temporary storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L516|Original Java source code}
   */
  private outputVariable(): void {
    for (const variable of this.variable) {
      this.output.addInstruction(variable, 'WORD', '0')
    }
    for (let number = 1; number <= this.maxHelperPosition; number++) {
      this.output.addInstruction(`hi$${number}`, 'WORD', '0')
    }
  }
}

/**
 * Parses the extended Mini language, including arrays, procedures, functions,
 * parameters, and local variables.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L7|Original Java source code}
 */
export class ExtendedParser extends Parser {
  /**
   * Globally declared identifiers, including variables and procedures.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L8|Original Java source code}
   */
  private globalIdentifiers = new Map<string, Identifier>()

  /**
   * Identifiers declared in the current procedure scope.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L9|Original Java source code}
   */
  private localIdentifiers = new Map<string, Identifier>()

  /**
   * Stack manager for the current procedure scope.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L10|Original Java source code}
   */
  private stack = new StackManager()

  /**
   * Counter used to generate unique assembly labels.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L11|Original Java source code}
   */
  private labelNumber = 0

  /**
   * Name of the procedure currently being parsed.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L12|Original Java source code}
   */
  private procedureName: string | null = null

  /**
   * Whether the current procedure declaration is a function.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L13|Original Java source code}
   */
  private isFunction = false

  /**
   * Creates a parser for the extended Mini language.
   *
   * @param source - Source text to parse.
   * @param errors - Error manager used to record parser errors.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L15|Original Java source code}
   */
  constructor(source: string, errors: ErrorManager) {
    super(source, errors, true)
  }

  /**
   * Parses the complete source and returns generated assembler text.
   *
   * @returns The resulting string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L23|Original Java source code}
   */
  parse(): string {
    this.Program()
    this.outputVariable()
    return this.output.getAssemblerText()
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
  private findIdentifier(name: string): Identifier | null {
    const local = this.localIdentifiers.get(name)
    if (local !== undefined) {
      return local
    }
    const global = this.globalIdentifiers.get(name)
    if (global !== undefined) {
      return global
    }
    this.addError(`Bezeichner nicht gefunden: ${name}`)
    return null
  }

  /**
   * Parses a complete extended-language program.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L42|Original Java source code}
   */
  private Program(): void {
    let procedureExists = false
    if (this.currentToken === Scanner.programToken) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken === Scanner.identifier) {
        this.programName = this.scanner.getIdentifier()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError('Bezeichner erwartet')
      }

      if (this.currentToken === Scanner.semicolon) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("';' erwartet")
      }

      while (this.currentToken === Scanner.varToken) {
        this.VariableDeclaration(null)
      }

      while (
        this.currentToken === Scanner.functionToken ||
        this.currentToken === Scanner.procedureToken
      ) {
        if (!procedureExists) {
          procedureExists = true
          this.output.addInstruction(null, 'JMP', `${this.programName}$Start`)
        }
        this.ProcedureDeclaration()
      }
      if (procedureExists) {
        this.output.addInstruction(`${this.programName}$Start`, null, null)
      }

      if (this.currentToken === Scanner.beginToken) {
        this.currentToken = this.scanner.nextToken()
        this.Block()
        if (this.currentToken === Scanner.endToken) {
          this.currentToken = this.scanner.nextToken()
          if (this.currentToken === Scanner.identifier) {
            if (this.programName !== this.scanner.getIdentifier()) {
              this.addError('Programmname erwartet')
            }
            this.currentToken = this.scanner.nextToken()
            if (this.currentToken === Scanner.dot) {
              this.currentToken = this.scanner.nextToken()
              if (this.currentToken !== Scanner.eof) {
                this.addError('Unzulässige Zeichen am Programmende')
              }
            } else {
              this.addError("'.' erwartet")
            }
          } else {
            this.addError('Bezeichner erwartet')
          }
        } else {
          this.addError("'END' erwartet")
        }
      } else {
        this.addError("'BEGIN' erwartet")
      }
    } else {
      this.addError("'PROGRAM' erwartet")
    }
    this.output.addInstruction(`${this.programName}$Ende`, 'HOLD', null)
  }

  /**
   * Parses a global or procedure-local variable declaration.
   *
   * @param stack - Stack offset manager.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L109|Original Java source code}
   */
  private VariableDeclaration(stack: StackManager | null): void {
    this.currentToken = this.scanner.nextToken()
    if (this.currentToken !== Scanner.identifier) {
      this.addError('Bezeichner erwartet')
      this.skipToSemicolon()
      this.currentToken = this.scanner.nextToken()
      return
    }

    do {
      const name = this.scanner.getIdentifier()
      if (
        (stack === null && this.globalIdentifiers.has(name)) ||
        (stack !== null && this.localIdentifiers.has(name))
      ) {
        this.addError('Bezeichner schon vereinbart')
      }
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken === Scanner.squareBracketOpen) {
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken === Scanner.number) {
          let length = this.scanner.getNumber()
          if (length <= 0) {
            this.addError('Feldlänge muss größer 0 sein.')
            length = 1
          }
          if (stack === null) {
            this.globalIdentifiers.set(name, new GlobalVariable(name, length))
          } else {
            this.localIdentifiers.set(
              name,
              new LocalVariable(
                name,
                length,
                stack.getOffsetForNewVariable(length)
              )
            )
          }
          this.currentToken = this.scanner.nextToken()
        } else {
          this.addError('Zahl erwartet')
        }
        if (this.currentToken === Scanner.squareBracketClose) {
          this.currentToken = this.scanner.nextToken()
        } else {
          this.addError('] erwartet')
        }
      } else if (stack === null) {
        this.globalIdentifiers.set(name, new GlobalVariable(name))
      } else {
        this.localIdentifiers.set(
          name,
          new LocalVariable(name, stack.getOffsetForNewVariable(1))
        )
      }

      if (this.currentToken === Scanner.comma) {
        this.currentToken = this.scanner.nextToken()
      }
    } while (this.currentToken === Scanner.identifier)

    if (this.currentToken === Scanner.semicolon) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("';' erwartet")
      this.skipToSemicolon()
      this.currentToken = this.scanner.nextToken()
    }
  }

  /**
   * Parses one formal parameter and assigns its stack offset.
   *
   * @param procedure - Procedure or function whose parameters or call is being
   *   processed.
   *
   * @returns The resulting numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L169|Original Java source code}
   */
  private ParameterDeclaration(procedure: Procedure): number {
    let isVarParameter = false
    if (this.currentToken === Scanner.varToken) {
      isVarParameter = true
      this.currentToken = this.scanner.nextToken()
    }

    let parameter: Parameter
    if (this.currentToken !== Scanner.identifier) {
      this.addError('Bezeichner erwartet')
      this.currentToken = this.scanner.nextToken()
      parameter = new Parameter('Dummy', isVarParameter)
    } else {
      const name = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken === Scanner.squareBracketOpen) {
        this.currentToken = this.scanner.nextToken()
        let length: number
        if (this.currentToken === Scanner.number) {
          length = this.scanner.getNumber()
          if (length <= 0) {
            this.addError('Feldlänge muss größer 0 sein.')
            length = 1
          }
          this.currentToken = this.scanner.nextToken()
        } else {
          this.addError('Zahl erwartet')
          length = 1
        }
        if (this.currentToken === Scanner.squareBracketClose) {
          this.currentToken = this.scanner.nextToken()
        } else {
          this.addError('] erwartet')
        }
        parameter = new Parameter(name, length, isVarParameter)
      } else {
        parameter = new Parameter(name, isVarParameter)
      }
    }

    procedure.appendParameter(parameter)
    if (this.currentToken === Scanner.comma) {
      this.currentToken = this.scanner.nextToken()
      const offset = this.ParameterDeclaration(procedure)
      parameter.setOffset(offset + 1)
      return !isVarParameter && parameter.isField()
        ? offset + parameter.getFieldLength()
        : offset + 1
    }
    parameter.setOffset(1)
    return !isVarParameter && parameter.isField()
      ? parameter.getFieldLength()
      : 1
  }

  /**
   * Parses a procedure or function declaration.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L224|Original Java source code}
   */
  private ProcedureDeclaration(): void {
    const oldStack = this.stack
    this.stack = new StackManager()
    this.isFunction = this.currentToken === Scanner.functionToken
    this.currentToken = this.scanner.nextToken()
    if (this.currentToken === Scanner.identifier) {
      this.procedureName = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError('Bezeichner erwartet')
      this.procedureName = 'Dummy'
    }

    if (this.globalIdentifiers.has(this.procedureName)) {
      this.addError('Bezeichner schon vereinbart')
    }
    const procedure = new Procedure(this.procedureName, this.isFunction)
    this.globalIdentifiers.set(this.procedureName, procedure)
    if (this.currentToken === Scanner.parenthesisOpen) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken !== Scanner.parenthesisClose) {
        this.ParameterDeclaration(procedure)
      }
      if (this.currentToken === Scanner.parenthesisClose) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("')' erwartet")
        this.skipToSemicolon()
      }
    } else {
      this.addError("'(' erwartet")
    }

    if (this.currentToken === Scanner.semicolon) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("';' erwartet")
    }
    for (const parameter of procedure.getParameters()) {
      this.localIdentifiers.set(parameter.getName(), parameter)
    }
    while (this.currentToken === Scanner.varToken) {
      this.VariableDeclaration(this.stack)
    }

    const localLength = -this.stack.getOffset()
    if (localLength > 0) {
      this.output.addInstruction(this.procedureName, 'RSV', `$${localLength}`)
    } else {
      this.output.addInstruction(this.procedureName, null, null)
    }

    if (this.currentToken === Scanner.beginToken) {
      this.currentToken = this.scanner.nextToken()
      this.Block()
      if (this.currentToken === Scanner.endToken) {
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken === Scanner.identifier) {
          if (this.procedureName !== this.scanner.getIdentifier()) {
            this.addError('Prozedurname erwartet')
          }
          this.currentToken = this.scanner.nextToken()
          if (this.currentToken === Scanner.semicolon) {
            this.currentToken = this.scanner.nextToken()
          } else {
            this.addError("';' erwartet")
          }
        } else {
          this.addError('Bezeichner erwartet')
        }
      } else {
        this.addError("'END' erwartet")
      }
    } else {
      this.addError("'BEGIN' erwartet")
    }

    if (localLength > 0) {
      this.output.addInstruction(
        `${this.procedureName}$Ende`,
        'REL',
        `$${localLength}`
      )
      this.output.addInstruction(null, 'RTS', null)
    } else {
      this.output.addInstruction(`${this.procedureName}$Ende`, 'RTS', null)
    }
    this.stack = oldStack
    this.localIdentifiers.clear()
    this.procedureName = null
  }

  /**
   * Parses a statement block until its block end.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L318|Original Java source code}
   */
  private Block(): void {
    while (!this.checkBlockEnd() && this.currentToken !== Scanner.eof) {
      if (this.currentToken === Scanner.identifier) {
        const identifier = this.findIdentifier(this.scanner.getIdentifier())
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken === Scanner.parenthesisOpen) {
          this.currentToken = this.scanner.nextToken()
          this.ProcedureCall(identifier)
        } else {
          this.Assignment(identifier)
        }
      } else if (this.currentToken === Scanner.ifToken) {
        this.ConditionalStatement()
      } else if (this.currentToken === Scanner.whileToken) {
        this.RepeatStart()
      } else if (this.currentToken === Scanner.forToken) {
        this.CountingLoop()
      } else if (this.currentToken === Scanner.repeatToken) {
        this.RepeatEnd()
      } else if (this.currentToken === Scanner.returnToken) {
        this.currentToken = this.scanner.nextToken()
        if (this.isFunction) {
          if (this.currentToken === Scanner.semicolon) {
            this.addError('Funktionsergebnis erwartet')
          } else {
            const storage = this.AdditiveExpression()
            storage.load(this.output)
          }
        } else if (this.currentToken !== Scanner.semicolon) {
          this.addError('Ausdruck nach RETURN nicht erlaubt')
        }
        this.output.addInstruction(
          null,
          'JMP',
          this.procedureName === null
            ? `${this.programName}$Ende`
            : `${this.procedureName}$Ende`
        )
      }

      if (this.currentToken === Scanner.semicolon) {
        this.currentToken = this.scanner.nextToken()
      } else if (!this.checkBlockEnd()) {
        this.addError("';' erwartet")
        if (
          this.currentToken !== Scanner.identifier &&
          this.currentToken !== Scanner.ifToken &&
          this.currentToken !== Scanner.whileToken &&
          this.currentToken !== Scanner.forToken &&
          this.currentToken !== Scanner.repeatToken
        ) {
          this.currentToken = this.scanner.nextToken()
        }
      }
    }
  }

  /**
   * Parses and pushes actual procedure or function parameters.
   *
   * @param procedure - Procedure or function whose parameters or call is being
   *   processed.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L368|Original Java source code}
   */
  private setParameters(procedure: Procedure): void {
    const parameter = procedure.getParameters()
    let parameterIndex = 0
    let currentParameter = parameter[parameterIndex]

    while (true) {
      if (currentParameter === undefined) {
        this.addError('Mehr aktuelle als formale Paramter')
      }

      const identifier =
        this.currentToken === Scanner.identifier
          ? this.findIdentifier(this.scanner.getIdentifier())
          : null
      let storage = this.AdditiveExpression()
      if (currentParameter?.isVarParameter()) {
        if (
          !(storage instanceof GlobalStorage) &&
          !(storage instanceof StackStorage)
        ) {
          this.addError('Variable erwartet')
        } else if (currentParameter.isField() && !storage.isField()) {
          this.addError('Feld erwartet')
        } else if (!currentParameter.isField() && storage.isField()) {
          this.addError('Einfachen Wert erwartet')
        } else if (
          currentParameter.isField() &&
          storage.isField() &&
          identifier instanceof Variable &&
          currentParameter.getFieldLength() !== identifier.getFieldLength()
        ) {
          this.addError('Felder haben unterschiedliche Längen')
        }
        storage.loadAddress(this.output, false)
        this.output.addInstruction(null, 'PUSH', null)
        this.stack.decrement()
      } else if (currentParameter?.isField()) {
        if (!storage.isField()) {
          this.addError('Einfachen Wert erwartet')
        } else if (
          identifier instanceof Variable &&
          currentParameter.getFieldLength() !== identifier.getFieldLength()
        ) {
          this.addError('Felder haben unterschiedliche Längen')
        }

        this.output.addInstruction(
          null,
          'RSV',
          `$${currentParameter.getFieldLength()}`
        )
        this.stack.decrement(currentParameter.getFieldLength())
        this.output.addInstruction(null, 'LOAD', '$0(SP)')
        this.output.addInstruction(null, 'PUSH', null)
        new StackStorageHelper(
          this.stack,
          true,
          currentParameter.getFieldLength()
        )
        storage.loadAddress(this.output, false)
        this.output.addInstruction(null, 'PUSH', null)
        new StackStorageHelper(
          this.stack,
          true,
          currentParameter.getFieldLength()
        )
        for (
          let index = 0;
          index < currentParameter.getFieldLength();
          index++
        ) {
          this.output.addInstruction(null, 'LOAD', '@0(SP)')
          this.output.addInstruction(null, 'STORE', '@1(SP)')
          if (index !== currentParameter.getFieldLength() - 1) {
            this.output.addInstruction(null, 'LOAD', '1(SP)')
            this.output.addInstruction(null, 'ADDI', '1')
            this.output.addInstruction(null, 'STORE', '1(SP)')
            this.output.addInstruction(null, 'LOAD', '0(SP)')
            this.output.addInstruction(null, 'ADDI', '1')
            this.output.addInstruction(null, 'STORE', '0(SP)')
          }
        }
        this.output.addInstruction(null, 'REL', '$2')
        this.stack.increment(2)
      } else {
        if (storage.isField()) {
          this.addError('Einfachen Wert erwartet')
        }
        storage.load(this.output)
        this.output.addInstruction(null, 'PUSH', null)
        this.stack.decrement()
      }

      if (this.currentToken !== Scanner.comma) {
        if (parameterIndex < parameter.length - 1) {
          this.addError('Mehr formale als aktuelle Paramter')
        }
        return
      }
      this.currentToken = this.scanner.nextToken()
      parameterIndex++
      currentParameter = parameter[parameterIndex]
    }
  }

  /**
   * Parses a procedure or function call.
   *
   * @param identifier - Resolved identifier.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L451|Original Java source code}
   */
  private ProcedureCall(identifier: Identifier | null): void {
    let procedure: Procedure
    if (identifier === null) {
      this.addError('Unbekannte Variable')
      procedure = new Procedure('Dummy', false)
    } else if (!(identifier instanceof Procedure)) {
      this.addError('Prozedur / Funktion erwartet')
      procedure = new Procedure('Dummy', false)
    } else {
      procedure = identifier
    }

    if (this.currentToken === Scanner.parenthesisClose) {
      if (procedure.getParameters().length !== 0) {
        this.addError('Parameter erwartet')
      }
      this.currentToken = this.scanner.nextToken()
    } else {
      this.setParameters(procedure)
      if (this.currentToken === Scanner.parenthesisClose) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("')' erwartet")
      }
    }

    this.output.addInstruction(null, 'JSR', procedure.getName())
    const parameterCount = procedure.getParameterCount()
    if (parameterCount !== 0) {
      this.output.addInstruction(null, 'REL', `$${parameterCount}`)
      this.stack.increment(parameterCount)
    }
  }

  /**
   * Parses an assignment to a scalar or array variable.
   *
   * @param identifier - Resolved identifier.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L483|Original Java source code}
   */
  private Assignment(identifier: Identifier | null): void {
    let variable: Variable
    if (identifier === null) {
      this.addError('Unbekannte Variable')
      variable = new GlobalVariable(
        'Dummy',
        this.currentToken === Scanner.squareBracketOpen ? 1 : -1
      )
    } else if (!(identifier instanceof Variable)) {
      this.addError('Variable erwartet')
      variable = new GlobalVariable(
        'Dummy',
        this.currentToken === Scanner.squareBracketOpen ? 1 : -1
      )
    } else {
      variable = identifier
    }

    let arrayIndex = false
    let target = Storage.getStorageForVariable(variable, this.stack)
    if (this.currentToken === Scanner.squareBracketOpen) {
      arrayIndex = true
      if (!variable.isField()) {
        this.addError('Feldbezeichner erwartet')
      }
      this.currentToken = this.scanner.nextToken()
      const index = this.AdditiveExpression()
      index.load(this.output)
      index.releaseStorage(this.output)
      target.loadAddress(this.output, true)
      target = Storage.allocateTemporary(this.output, this.stack, true)
      if (this.currentToken === Scanner.squareBracketClose) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("']' erwartet")
      }
    }

    if (this.currentToken === Scanner.assignment) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("':=' erwartet")
      if (
        this.currentToken === Scanner.equal ||
        this.currentToken !== Scanner.invalid
      ) {
        this.currentToken = this.scanner.nextToken()
      }
    }

    let value = this.AdditiveExpression()
    if (!arrayIndex && variable.isField()) {
      if (!value.isField()) {
        this.addError('Feld erwartet')
      } else if (variable.getFieldLength() !== value.getFieldLength()) {
        this.addError('Felder müssen gleiche Länge haben')
      }
      value.loadAddress(this.output, false)
      value = Storage.allocateTemporary(this.output, this.stack, true)
      target.loadAddress(this.output, false)
      target = Storage.allocateTemporary(this.output, this.stack, true)
      for (let index = 0; index < variable.getFieldLength(); index++) {
        this.output.addInstruction(null, 'LOAD', '@1(SP)')
        this.output.addInstruction(null, 'STORE', '@0(SP)')
        if (index !== variable.getFieldLength() - 1) {
          this.output.addInstruction(null, 'LOAD', '1(SP)')
          this.output.addInstruction(null, 'ADDI', '1')
          this.output.addInstruction(null, 'STORE', '1(SP)')
          this.output.addInstruction(null, 'LOAD', '0(SP)')
          this.output.addInstruction(null, 'ADDI', '1')
          this.output.addInstruction(null, 'STORE', '0(SP)')
        }
      }
      this.output.addInstruction(null, 'REL', '$2')
      this.stack.increment(2)
    } else {
      if (value.isField()) {
        this.addError('einfachen Wert erwartet')
      }
      value.load(this.output)
      value.releaseStorage(this.output)
      target.operate(this.output, 'STORE')
      target.releaseStorage(this.output)
    }
  }

  /**
   * Parses addition and subtraction expressions.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L563|Original Java source code}
   */
  private AdditiveExpression(): Storage {
    let negative = false
    if (this.currentToken === Scanner.plus) {
      this.currentToken = this.scanner.nextToken()
    } else if (this.currentToken === Scanner.minus) {
      this.currentToken = this.scanner.nextToken()
      negative = true
    }

    let left = this.MultiplicativeExpression()
    if (negative) {
      if (left instanceof LoadedStorage) {
        left = Storage.allocateTemporary(this.output, this.stack, false)
      }
      this.output.addInstruction(null, 'LOADI', '0')
      left.operate(this.output, 'SUB')
      left.releaseStorage(this.output)
      left = new LoadedStorage()
    }

    while (
      this.currentToken === Scanner.plus ||
      this.currentToken === Scanner.minus
    ) {
      const instruction = this.currentToken === Scanner.plus ? 'ADD' : 'SUB'
      if (left instanceof LoadedStorage) {
        left = Storage.allocateTemporary(this.output, this.stack, false)
      }
      this.currentToken = this.scanner.nextToken()
      let right = this.MultiplicativeExpression()
      if (right instanceof LoadedStorage) {
        right = Storage.allocateTemporary(this.output, this.stack, false)
      }
      left.load(this.output)
      right.operate(this.output, instruction)
      right.releaseStorage(this.output)
      left.releaseStorage(this.output)
      left = new LoadedStorage()
    }
    return left
  }

  /**
   * Parses multiplication, division, and remainder expressions.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L612|Original Java source code}
   */
  private MultiplicativeExpression(): Storage {
    let left = this.Factor()
    while (
      this.currentToken === Scanner.times ||
      this.currentToken === Scanner.divide ||
      this.currentToken === Scanner.remainder
    ) {
      const instruction =
        this.currentToken === Scanner.times
          ? 'MUL'
          : this.currentToken === Scanner.divide
            ? 'DIV'
            : 'MOD'
      if (left instanceof LoadedStorage) {
        left = Storage.allocateTemporary(this.output, this.stack, false)
      }
      this.currentToken = this.scanner.nextToken()
      let right = this.Factor()
      if (right instanceof LoadedStorage) {
        right = Storage.allocateTemporary(this.output, this.stack, false)
      }
      left.load(this.output)
      right.operate(this.output, instruction)
      right.releaseStorage(this.output)
      left.releaseStorage(this.output)
      left = new LoadedStorage()
    }
    return left
  }

  /**
   * Parses an expression factor.
   *
   * @returns The storage location representing the parsed value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L643|Original Java source code}
   */
  private Factor(): Storage {
    if (this.currentToken === Scanner.identifier) {
      const identifier = this.findIdentifier(this.scanner.getIdentifier())
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken === Scanner.parenthesisOpen) {
        this.currentToken = this.scanner.nextToken()
        this.ProcedureCall(identifier)
        return new LoadedStorage()
      }
      let variable: Variable
      if (!(identifier instanceof Variable)) {
        this.addError('Variablenbezeichner erwartet')
        variable = new GlobalVariable(
          'Dummy',
          this.currentToken === Scanner.squareBracketOpen ? 1 : -1
        )
      } else {
        variable = identifier
      }
      let storage = Storage.getStorageForVariable(variable, this.stack)
      if (this.currentToken === Scanner.squareBracketOpen) {
        if (!variable.isField()) {
          this.addError('Feldbezeichner erwartet')
        }
        this.currentToken = this.scanner.nextToken()
        const index = this.AdditiveExpression()
        index.load(this.output)
        index.releaseStorage(this.output)
        storage.loadAddress(this.output, true)
        storage = Storage.allocateTemporary(this.output, this.stack, true)
        if (this.currentToken === Scanner.squareBracketClose) {
          this.currentToken = this.scanner.nextToken()
        } else {
          this.addError("']' erwartet")
        }
      }
      return storage
    }
    if (this.currentToken === Scanner.number) {
      const storage = new ConstantStorage(this.scanner.getNumber())
      this.currentToken = this.scanner.nextToken()
      return storage
    }
    if (this.currentToken === Scanner.parenthesisOpen) {
      this.currentToken = this.scanner.nextToken()
      const storage = this.AdditiveExpression()
      if (this.currentToken === Scanner.parenthesisClose) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError("')' erwartet")
        if (!this.checkBlockEnd() && this.currentToken !== Scanner.semicolon) {
          this.currentToken = this.scanner.nextToken()
        }
      }
      return storage
    }
    this.addError("Bezeichner, Zahl oder '(' erwartet")
    const storage = new ConstantStorage(0)
    if (!this.checkBlockEnd()) {
      this.currentToken = this.scanner.nextToken()
    }
    return storage
  }

  /**
   * Parses a comparison and emits its conditional branch.
   *
   * @param label - Optional assembler label.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L702|Original Java source code}
   */
  private Condition(label: number): void {
    let left = this.AdditiveExpression()
    let jump = ''
    if (this.currentToken === Scanner.equal) {
      jump = 'JMPNZ'
    } else if (this.currentToken === Scanner.notEqual) {
      jump = 'JMPZ'
    } else if (this.currentToken === Scanner.less) {
      jump = 'JMPNN'
    } else if (this.currentToken === Scanner.lessOrEqual) {
      jump = 'JMPP'
    } else if (this.currentToken === Scanner.greater) {
      jump = 'JMPNP'
    } else if (this.currentToken === Scanner.greaterOrEqual) {
      jump = 'JMPN'
    } else {
      this.addError("'=', '<>', '>', '>=', '<' oder '<=' erwartet")
    }

    if (left instanceof LoadedStorage) {
      left = Storage.allocateTemporary(this.output, this.stack, false)
    }
    this.currentToken = this.scanner.nextToken()
    let right = this.AdditiveExpression()
    if (right instanceof LoadedStorage) {
      right = Storage.allocateTemporary(this.output, this.stack, false)
    }
    left.load(this.output)
    right.operate(this.output, 'CMP')
    right.releaseStorage(this.output)
    left.releaseStorage(this.output)
    this.output.addInstruction(null, jump, `M$${label}`)
  }

  /**
   * Parses an `IF` statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L738|Original Java source code}
   */
  private ConditionalStatement(): void {
    const label1 = ++this.labelNumber
    const label2 = ++this.labelNumber
    this.currentToken = this.scanner.nextToken()
    this.Condition(label1)
    if (this.currentToken === Scanner.thenToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'THEN' erwartet")
    }
    this.Block()
    if (this.currentToken === Scanner.elseToken) {
      this.currentToken = this.scanner.nextToken()
      this.output.addInstruction(null, 'JMP', `M$${label2}`)
      this.output.addInstruction(`M$${label1}`, null, null)
      this.Block()
      this.output.addInstruction(`M$${label2}`, null, null)
    } else {
      this.output.addInstruction(`M$${label1}`, null, null)
    }
    if (this.currentToken === Scanner.endToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'END' erwartet")
    }
  }

  /**
   * Parses a `WHILE` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L767|Original Java source code}
   */
  private RepeatStart(): void {
    const label1 = ++this.labelNumber
    const label2 = ++this.labelNumber
    this.output.addInstruction(`M$${label1}`, null, null)
    this.currentToken = this.scanner.nextToken()
    this.Condition(label2)
    if (this.currentToken === Scanner.doToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'DO' erwartet")
    }
    this.Block()
    this.output.addInstruction(null, 'JMP', `M$${label1}`)
    this.output.addInstruction(`M$${label2}`, null, null)
    if (this.currentToken === Scanner.endToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'END' erwartet")
    }
  }

  /**
   * Parses a `REPEAT` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L789|Original Java source code}
   */
  private RepeatEnd(): void {
    const label = ++this.labelNumber
    this.output.addInstruction(`M$${label}`, null, null)
    this.currentToken = this.scanner.nextToken()
    this.Block()
    if (this.currentToken === Scanner.untilToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'UNTIL' erwartet")
    }
    this.Condition(label)
  }

  /**
   * Parses a counted `FOR` loop.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L803|Original Java source code}
   */
  private CountingLoop(): void {
    const label1 = ++this.labelNumber
    const label2 = ++this.labelNumber
    this.currentToken = this.scanner.nextToken()
    let variable: Variable
    if (this.currentToken === Scanner.identifier) {
      const identifier = this.findIdentifier(this.scanner.getIdentifier())
      if (identifier === null) {
        this.addError('Unbekannte Variable')
        variable = new GlobalVariable('Dummy')
      } else if (!(identifier instanceof Variable)) {
        this.addError('Variable erwartet')
        variable = new GlobalVariable('Dummy')
      } else {
        variable = identifier
      }
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError('Bezeichner erwartet')
      variable = new GlobalVariable('Dummy')
    }
    const storage = Storage.getStorageForVariable(variable, this.stack)
    if (this.currentToken === Scanner.assignment) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("':=' erwartet")
      if (
        this.currentToken === Scanner.equal ||
        this.currentToken === Scanner.invalid
      ) {
        this.currentToken = this.scanner.nextToken()
      }
    }
    let value = this.AdditiveExpression()
    value.load(this.output)
    storage.operate(this.output, 'STORE')
    if (this.currentToken === Scanner.toToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'TO' erwartet")
    }
    value = this.AdditiveExpression()
    value.load(this.output)
    const limit = Storage.allocateTemporary(this.output, this.stack, false)

    let step: number
    if (this.currentToken === Scanner.byToken) {
      this.currentToken = this.scanner.nextToken()
      let negative = false
      if (this.currentToken === Scanner.plus) {
        this.currentToken = this.scanner.nextToken()
      } else if (this.currentToken === Scanner.minus) {
        this.currentToken = this.scanner.nextToken()
        negative = true
      }
      if (this.currentToken === Scanner.number) {
        step = this.scanner.getNumber()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.addError('Zahl erwartet')
        step = 1
      }
      if (negative) {
        step = -step
      }
      if (step === 0) {
        this.addError('Die Schrittweite darf nicht 0 sein')
        step = 1
      }
    } else {
      step = 1
    }
    if (this.currentToken === Scanner.doToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'DO' erwartet")
    }

    this.output.addInstruction(`M$${label1}`, null, null)
    storage.load(this.output)
    limit.operate(this.output, 'CMP')
    this.output.addInstruction(null, step > 0 ? 'JMPP' : 'JMPN', `M$${label2}`)
    this.Block()
    storage.load(this.output)
    this.output.addInstruction(null, 'ADDI', `${step}`)
    this.output.addInstruction(null, 'JMPV', `M$${label2}`)
    storage.operate(this.output, 'STORE')
    this.output.addInstruction(null, 'JMP', `M$${label1}`)
    this.output.addInstruction(`M$${label2}`, null, null)
    if (this.currentToken === Scanner.endToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.addError("'END' erwartet")
    }
    limit.releaseStorage(this.output)
  }

  /**
   * Emits declarations for global variables and arrays.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L908|Original Java source code}
   */
  private outputVariable(): void {
    for (const identifier of this.globalIdentifiers.values()) {
      if (identifier instanceof GlobalVariable) {
        this.output.addInstruction(identifier.getName(), 'WORD', '0')
        for (let index = 2; index <= identifier.getFieldLength(); index++) {
          this.output.addInstruction(null, 'WORD', '0')
        }
      }
    }
  }
}
