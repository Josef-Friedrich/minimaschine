/**
 * @module
 *
 * Parses simple and extended Minimaschine pseudocode and generates assembler
 * output.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js|Original Javascript source code}
 */

import type { ErrorManager } from './error-manager.js'

/**
 * Accumulates labels, instructions, and operands before assembly output.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L8|Original Javascript source code}
 */
class CodeStorage {
  /**
   * Labels for each emitted assembler output line.
   */
  declare labels: string[]

  /**
   * Instruction mnemonics for each emitted assembler output line.
   */
  declare instructions: string[]

  /**
   * Optional operands for each emitted assembler output line.
   */
  declare addressParts: (string | null)[]

  /**
   * Number used to allocate the next generated internal label.
   */
  declare labelNumber: number

  /**
   * Initializes empty instruction, operand, and label lists.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L9|Original Javascript source code}
   */
  constructor() {
    this.labels = []
    this.instructions = []
    this.addressParts = []
    this.labelNumber = 0
  }

  /**
   * Adds a label at the current output position.
   *
   * @param label - Label to add.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L16|Original Javascript source code}
   */
  addLabel(label: string): void {
    this.addLabelAndInstruction(label, '', '')
  }

  /**
   * Adds an instruction and its operand at the current output position.
   *
   * @param instruction - Assembly instruction.
   * @param address - Optional operand text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L20|Original Javascript source code}
   */
  addInstruction(instruction: string, address: string | null): void {
    this.addLabelAndInstruction('', instruction, address)
  }

  /**
   * Adds one output line containing an optional label, instruction, and
   * operand.
   *
   * @param label - Label to add.
   * @param instruction - Assembly instruction.
   * @param address - Optional operand text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L23|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L24|Original Javascript source code}
   */
  addLabelAndInstruction(
    label: string,
    instruction: string,
    address: string | null
  ): void {
    this.labels.push(label)
    this.instructions.push(instruction)
    this.addressParts.push(address)
  }

  /**
   * Returns the index of the most recently emitted line.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L30|Original Javascript source code}
   */
  getCodePosition(): number {
    return this.instructions.length - 1
  }

  /**
   * Replaces a branch at the given output position with its inverse.
   *
   * @param position - One-based or generated output position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L33|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L34|Original Javascript source code}
   */
  invertJump(position: number): void {
    switch (this.instructions[position]) {
      case 'JMPNZ':
        this.instructions[position] = 'JMPZ'
        break
      case 'JMPZ':
        this.instructions[position] = 'JMPNZ'
        break
      case 'JMPP':
        this.instructions[position] = 'JMPNP'
        break
      case 'JMPNN':
        this.instructions[position] = 'JMPN'
        break
      case 'JMPN':
        this.instructions[position] = 'JMPNN'
        break
      case 'JMPNP':
        this.instructions[position] = 'JMPP'
        break
      case 'JMP':
        this.instructions[position] = 'NOP'
        break
      case 'NOP':
        this.instructions[position] = 'JMP'
        break
      default:
        //nix
        break
    }
  }

  /**
   * Replaces the operand at an existing output position.
   *
   * @param position - One-based or generated output position.
   * @param addressPart - Value supplied as adressteil.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L62|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L66|Original Javascript source code}
   */
  setAddressPart(position: number, addressPart: string): void {
    this.addressParts[position] = addressPart
  }

  /**
   * Allocates and returns the next generated label number.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L66|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L70|Original Javascript source code}
   */
  getLabelNumber(): number {
    this.labelNumber += 1
    return this.labelNumber
  }

  /**
   * Serializes the accumulated output as assembler source.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L71|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L75|Original Javascript source code}
   */
  getAssembler(): string {
    if (this.labels.length == 0) {
      return ''
    }
    let text = ''
    for (let i = 0; i < this.labels.length; i++) {
      let line = this.labels[i]
      if (line != '' && line.charAt(0) != '#') {
        line += ':'
      }
      if (this.instructions[i] != '') {
        line = line + '\t' + this.instructions[i]
        if (this.addressParts[i] != '') {
          line = line + '\t' + this.addressParts[i]
        }
      }
      text = text + line + '\n'
    }
    return text
  }
}

/**
 * Tracks stack offsets and local-variable storage while generating code.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L97|Original Javascript source code}
 */
class StackManager {
  /**
   * Current stack-relative offset for generated frame accesses.
   */
  declare offset: number

  /**
   * Number of words reserved for local variables.
   */
  declare localLength: number

  /**
   * Starts with no allocated stack storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L98|Original Javascript source code}
   */
  constructor() {
    this.offset = 0
    this.localLength = 0
  }

  /**
   * Moves the current stack offset down by one word.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L103|Original Javascript source code}
   */
  decrement(): void {
    this.offset -= 1
  }

  /**
   * Moves the current stack offset up by one word.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L107|Original Javascript source code}
   */
  increment(): void {
    this.offset += 1
  }

  /**
   * Reserves the specified number of words below the current offset.
   *
   * @param length - Value supplied as länge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L111|Original Javascript source code}
   */
  decrementBy(length: number): void {
    this.offset -= length
  }

  /**
   * Releases the specified number of words above the current offset.
   *
   * @param length - Value supplied as länge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L115|Original Javascript source code}
   */
  incrementBy(length: number): void {
    this.offset += length
  }

  /**
   * Returns the current stack-relative offset.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L23|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L119|Original Javascript source code}
   */
  getOffset(): number {
    return this.offset
  }

  /**
   * Reserves storage for local variables and records its size.
   *
   * @param length - Value supplied as länge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L27|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L123|Original Javascript source code}
   */
  allocateLocalStorage(length: number): void {
    this.localLength = length
    this.offset -= length
  }

  /**
   * Returns the number of words reserved for local variables.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L32|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L128|Original Javascript source code}
   */
  getLocalStorage(): number {
    return this.localLength
  }

  /**
   * Reserves storage for a new variable and returns its resulting offset.
   *
   * @param length - Value supplied as länge.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L36|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L132|Original Javascript source code}
   */
  getOffsetForNewVariable(length: number): number {
    this.offset -= length
    return this.offset
  }
}

/**
 * Numeric identifiers for the pseudocode type categories.
 */
const Type: Record<string, number> = {
  integer: 0,
  boolean: 1,
  array: 2,
  void: 3
}

/**
 * Describes a source-language type and its storage requirements.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L144|Original Javascript source code}
 */
abstract class TypeDescription {
  /**
   * Returns the category identifier for this type.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L145|Original Javascript source code}
   */
  abstract getType(): number

  /**
   * Returns the number of machine words required by this type.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L147|Original Javascript source code}
   */
  abstract getMemoryRequirement(): number

  /**
   * Reports whether this type has the same category and shape as another.
   *
   * @param type - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L149|Original Javascript source code}
   */
  abstract isTypeEqual(type: TypeDescription): boolean
}

/**
 * Describes the scalar integer type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L152|Original Javascript source code}
 */
class IntegerType extends TypeDescription {
  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L153|Original Javascript source code}
   */
  getType(): number {
    return Type.integer
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L157|Original Javascript source code}
   */
  getMemoryRequirement(): number {
    return 1
  }

  /**
   * @param type - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L161|Original Javascript source code}
   */
  isTypeEqual(type: TypeDescription): boolean {
    return type.getType() == Type.integer
  }
}

/**
 * Describes the scalar boolean type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L166|Original Javascript source code}
 */
class BooleanType extends TypeDescription {
  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L167|Original Javascript source code}
   */
  getType(): number {
    return Type.boolean
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L171|Original Javascript source code}
   */
  getMemoryRequirement(): number {
    return 1
  }

  /**
   * @param type - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L175|Original Javascript source code}
   */
  isTypeEqual(type: TypeDescription): boolean {
    return type.getType() == Type.boolean
  }
}

/**
 * Describes a fixed-size array and its element type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L180|Original Javascript source code}
 */
class ArrayType extends TypeDescription {
  /**
   * Number of elements in the array.
   */
  declare anzahl: number

  /**
   * Source-language type of every array element.
   */
  declare elementTyp: TypeDescription

  /**
   * Creates an array type with the specified length and element type.
   *
   * @param count - Value supplied as anz.
   * @param element - Value supplied as element.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L181|Original Javascript source code}
   */
  constructor(count: number, element: IntegerType) {
    super()
    this.anzahl = count
    this.elementTyp = element
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L187|Original Javascript source code}
   */
  getType(): number {
    return Type.array
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L191|Original Javascript source code}
   */
  getMemoryRequirement(): number {
    return this.anzahl
  }

  /**
   * Returns the type of each array element.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L195|Original Javascript source code}
   */
  getElementType(): TypeDescription {
    return this.elementTyp
  }

  /**
   * @param type - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L27|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L199|Original Javascript source code}
   */
  isTypeEqual(type: TypeDescription): boolean {
    if (type instanceof ArrayType) {
      return (
        this.elementTyp.isTypeEqual(type.getElementType()) &&
        this.getMemoryRequirement() == type.getMemoryRequirement()
      )
    } else {
      return false
    }
  }
}

/**
 * Describes a procedure type with no result value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L211|Original Javascript source code}
 */
class VoidType extends TypeDescription {
  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L212|Original Javascript source code}
   */
  getType(): number {
    return Type.void
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L216|Original Javascript source code}
   */
  getMemoryRequirement(): number {
    return 0
  }

  /**
   * @param type - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L220|Original Javascript source code}
   */
  isTypeEqual(type: TypeDescription): boolean {
    return type.getType() == Type.void
  }
}

/**
 * Represents a computed value or address during simple pseudocode translation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L225|Original Javascript source code}
 */
abstract class Attribute {
  /**
   * Output accumulator used when code is generated for this value.
   */
  declare t: CodeStorage

  /**
   * Source-language type represented by this attribute.
   */
  declare type: TypeDescription

  /**
   * Creates a generated-value descriptor with its output sink and type.
   *
   * @param t - Value supplied as t.
   * @param type - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L226|Original Javascript source code}
   */
  constructor(t: CodeStorage, type: TypeDescription) {
    this.t = t
    this.type = type
  }

  //abstract void Laden();

  //abstract void Operation(String operand);

  //abstract void AdresseLaden(boolean addieren);

  /**
   * Returns the source-language type represented by this descriptor.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L237|Original Javascript source code}
   */
  getType(): TypeDescription {
    return this.type
  }

  /**
   * Loads the represented value into the accumulator.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L231|Original Javascript source code}
   */
  abstract load(): void

  /**
   * Applies an instruction using the represented value as its operand.
   *
   * @param operand - Value supplied as operand.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L233|Original Javascript source code}
   */
  abstract applyOperation(operand: string): void

  /**
   * Loads the represented address, optionally adding it to the accumulator.
   *
   * @param add - Whether the address should be increased.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L16|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L235|Original Javascript source code}
   */
  abstract loadAddress(add: boolean): void
}

/**
 * Represents a value that is already available in the accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L242|Original Javascript source code}
 */
class LoadedAttribute extends Attribute {
  /**
   * Creates a descriptor for a value already present in the accumulator.
   *
   * @param t - Value supplied as t.
   * @param type - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L243|Original Javascript source code}
   */
  constructor(
    t: CodeStorage,
    type: ArrayType | IntegerType | IntegerType | BooleanType
  ) {
    super(t, type)
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L9|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L247|Original Javascript source code}
   */
  load(): void {
    // Ist schon im Akkumulator
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L251|Original Javascript source code}
   */
  applyOperation(operand: string): void {
    //geht nicht
    this.t.addInstruction(operand + 'ill', null)
  }

  /**
   * @param _addieren - Value supplied as addieren.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L256|Original Javascript source code}
   */
  loadAddress(_addieren: boolean): void {
    //geht nicht
    this.t.addInstruction('ill', null)
  }
}

/**
 * Represents a compile-time constant used during code generation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L262|Original Javascript source code}
 */
class ConstantAttribute extends Attribute {
  /**
   * Compile-time numeric value represented by this attribute.
   */
  declare value: number

  /**
   * Creates a descriptor for a compile-time constant.
   *
   * @param t - Value supplied as t.
   * @param type - Type description to compare.
   * @param value - Value supplied as wert.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L263|Original Javascript source code}
   */
  constructor(
    t: CodeStorage,
    type: ArrayType | IntegerType | IntegerType,
    value: number
  ) {
    super(t, type)
    this.value = value
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L268|Original Javascript source code}
   */
  load(): void {
    this.t.addInstruction('LOADI', '' + this.value)
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L272|Original Javascript source code}
   */
  applyOperation(operand: string): void {
    this.t.addInstruction(operand + 'I', '' + this.value)
  }

  /**
   * @param _addieren - Value supplied as addieren.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L276|Original Javascript source code}
   */
  loadAddress(_addieren: boolean): void {
    //geht nicht
    this.t.addInstruction('ill', null)
  }

  /**
   * Returns the constant's numeric value.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L26|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L281|Original Javascript source code}
   */
  getValue(): number {
    return this.value
  }
}

/**
 * Represents a named variable used by generated load and operation commands.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L286|Original Javascript source code}
 */
class VariableAttribute extends Attribute {
  /**
   * Assembly name or label that identifies the variable.
   */
  declare name: string

  /**
   * Creates a descriptor for a named variable.
   *
   * @param t - Value supplied as t.
   * @param type - Type description to compare.
   * @param name - Value supplied as name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L287|Original Javascript source code}
   */
  constructor(
    t: CodeStorage,
    type: ArrayType | IntegerType | IntegerType,
    name: string
  ) {
    super(t, type)
    this.name = name
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L292|Original Javascript source code}
   */
  load(): void {
    this.t.addInstruction('LOAD', this.name)
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L296|Original Javascript source code}
   */
  applyOperation(operand: string): void {
    this.t.addInstruction(operand, this.name)
  }

  /**
   * @param add - Whether the address should be increased.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L300|Original Javascript source code}
   */
  loadAddress(add: boolean): void {
    if (add) {
      this.t.addInstruction('ADDI', this.name)
    } else {
      this.t.addInstruction('LOADI', this.name)
    }
  }
}

/**
 * Represents a parameter or local variable stored relative to the stack.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L309|Original Javascript source code}
 */
class StackAttribute extends Attribute {
  /**
   * Absolute stack-frame offset of the referenced value.
   */
  declare offset: number

  /**
   * Whether memory indirection through the stack address is used.
   */
  declare indirect: boolean

  /**
   * Stack manager used to convert absolute offsets to current operands.
   */
  declare stack: StackManager

  /**
   * Creates a descriptor for a stack-relative value or address.
   *
   * @param t - Value supplied as t.
   * @param type - Type description to compare.
   * @param stack - Stack offset manager.
   * @param offset - Value supplied as offset.
   * @param indirect - Value supplied as indirekt.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L310|Original Javascript source code}
   */
  constructor(
    t: CodeStorage,
    type: ArrayType | IntegerType | IntegerType,
    stack: StackManager,
    offset: number,
    indirect: boolean
  ) {
    super(t, type)
    this.offset = offset
    this.indirect = indirect
    this.stack = stack
  }

  /**
   * Returns the assembler operand for this stack-relative location.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L317|Original Javascript source code}
   */
  getAddressPart(): string {
    return (
      (this.indirect ? '@' : '') +
      (this.offset - this.stack.getOffset()) +
      '(SP)'
    )
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L325|Original Javascript source code}
   */
  load(): void {
    this.t.addInstruction('LOAD', this.getAddressPart())
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L25|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L329|Original Javascript source code}
   */
  applyOperation(operand: string): void {
    this.t.addInstruction(operand, this.getAddressPart())
  }

  /**
   * @param add - Whether the address should be increased.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L30|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L333|Original Javascript source code}
   */
  loadAddress(add: boolean): void {
    this.t.addInstruction(
      add ? 'ADD' : 'LOAD',
      (this.indirect ? '' : '$') +
        (this.offset - this.stack.getOffset()) +
        '(SP)'
    )
  }
}

/**
 * Represents a boolean expression using unresolved true and false branches.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L343|Original Javascript source code}
 */
class ConditionAttribute extends Attribute {
  /**
   * Pending branch positions that execute when the condition is true.
   */
  declare wahr: number[]

  /**
   * Pending branch positions that execute when the condition is false.
   */
  declare falsch: number[]

  /**
   * Code position recorded for the first unresolved jump branch.
   */
  declare codeIndex: number

  /**
   * Creates a condition descriptor with its initial unresolved branch.
   *
   * @param t - Value supplied as t.
   * @param codeIndex - Value supplied as codeindex.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L344|Original Javascript source code}
   */
  constructor(t: CodeStorage, codeIndex: number) {
    super(t, new BooleanType())
    this.wahr = []
    this.falsch = []
    this.codeIndex = codeIndex
  }

  /**
   * Emits code that materializes the condition as an integer value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L16|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L351|Original Javascript source code}
   */
  load(): void {
    this.fixJumps(this.wahr)
    this.t.invertJump(this.codeIndex)
    this.falsch.push(this.codeIndex)
    this.t.addInstruction('LOADI', '1')
    this.t.addInstruction('JMP', 'M$')
    const index = this.t.getCodePosition()
    this.fixJumps(this.falsch)
    this.t.addInstruction('LOADI', '0')
    const labelNumber = this.t.getLabelNumber()
    this.t.addLabel('M$' + labelNumber)
    this.t.setAddressPart(index, 'M$' + labelNumber)
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L31|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L365|Original Javascript source code}
   */
  applyOperation(operand: string | null): void {
    //geht nicht
    this.t.addInstruction(operand + 'ill', null)
  }

  /**
   * @param _addieren - Value supplied as addieren.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L36|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L370|Original Javascript source code}
   */
  loadAddress(_addieren: boolean): void {
    //geht nicht
    this.t.addInstruction('ill', null)
  }

  /**
   * Resolves one branch list and returns the opposite list for later use.
   *
   * @param trueList - Value supplied as wahrListe.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L40|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L375|Original Javascript source code}
   */
  fixAndGetJumpList(trueList: boolean): number[] {
    if (trueList) {
      this.fixJumps(this.wahr)
      this.t.invertJump(this.codeIndex)
      this.falsch.push(this.codeIndex)
      return this.falsch
    } else {
      this.fixJumps(this.falsch)
      this.wahr.push(this.codeIndex)
      return this.wahr
    }
  }

  /**
   * Appends unresolved branches to the true or false branch list.
   *
   * @param trueList - Value supplied as wahrListe.
   * @param jumps - Value supplied as sprünge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L53|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L388|Original Javascript source code}
   */
  appendJumps(trueList: boolean, jumps: number[]): void {
    if (trueList) {
      this.wahr = this.wahr.concat(jumps)
    } else {
      this.falsch = this.falsch.concat(jumps)
    }
  }

  /**
   * Resolves every supplied branch to a newly emitted label.
   *
   * @param jumps - Value supplied as sprünge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L61|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L396|Original Javascript source code}
   */
  fixJumps(jumps: number[]): void {
    const labelNumber = this.t.getLabelNumber()
    for (const i of jumps) {
      this.t.setAddressPart(i, 'M$' + labelNumber)
    }
    this.t.addLabel('M$' + labelNumber)
  }

  /**
   * Swaps true and false branches and inverts the associated jump.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L71|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L404|Original Javascript source code}
   */
  swapJumps(): void {
    const hilf = this.wahr
    this.wahr = this.falsch
    this.falsch = hilf
    this.t.invertJump(this.codeIndex)
  }

  /**
   * Resolves each supplied branch to an existing generated label.
   *
   * @param jumps - Value supplied as sprünge.
   * @param labelNumber - Generated label number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L78|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L411|Original Javascript source code}
   */
  fixJumpsToLabel(jumps: number[], labelNumber: number): void {
    for (const i of jumps) {
      this.t.setAddressPart(i, 'M$' + labelNumber)
    }
  }

  /**
   * Converts a value descriptor into a condition with branch lists.
   *
   * @param attribute - Value supplied as attribut.
   * @param c - Value supplied as c.
   *
   * @returns The condition attribute produced by code generation.
   */
  static createCondition(
    attribute: Attribute,
    c: CodeStorage
  ): ConditionAttribute {
    if (attribute instanceof ConditionAttribute) {
      return attribute
    } else if (attribute instanceof ConstantAttribute) {
      if (attribute.getValue() > 0) {
        c.addInstruction('JMP', 'M$')
      } else {
        c.addInstruction('NOP', 'M$')
      }
      return new ConditionAttribute(c, c.getCodePosition())
    } else {
      attribute.load()
      c.addInstruction('JMPNZ', 'M$')
      return new ConditionAttribute(c, c.getCodePosition())
    }
  }
}

/**
 * Numeric categories used to distinguish declared identifiers.
 */
const IdentifierKind: Record<string, number> = {
  constant: 0,
  variable: 1,
  type: 2,
  method: 3
}

/**
 * Stores a declared source identifier, its category, and its type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L441|Original Javascript source code}
 */
class Identifier {
  /**
   * Source name of the declared identifier.
   */
  declare name: string

  /**
   * Category of the identifier, such as constant, variable, type, or method.
   */
  declare art: number

  /**
   * Declared source-language type of the identifier.
   */
  declare type: TypeDescription

  /**
   * Creates an identifier with its category and declared type.
   *
   * @param name - Value supplied as name.
   * @param art - Value supplied as art.
   * @param type - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L442|Original Javascript source code}
   */
  constructor(name: string, art: number, type: TypeDescription) {
    this.name = name
    this.art = art
    this.type = type
  }

  /**
   * Returns the category assigned to this identifier.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L448|Original Javascript source code}
   */
  getKind(): number {
    return this.art
  }

  /**
   * Returns the identifier's source name.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L452|Original Javascript source code}
   */
  getName(): string {
    return this.name
  }

  /**
   * Returns the identifier's declared type.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L456|Original Javascript source code}
   */
  getType(): TypeDescription {
    return this.type
  }
}

/**
 * Stores a named constant and its compile-time value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerKonstante.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L461|Original Javascript source code}
 */
class ConstantIdentifier extends Identifier {
  /**
   * Compile-time numeric value of the constant.
   */
  declare value: number

  /**
   * Creates a named constant with its declared type and value.
   *
   * @param name - Value supplied as name.
   * @param value - Value supplied as wert.
   * @param type - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerKonstante.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L462|Original Javascript source code}
   */
  constructor(name: string, value: number, type: BooleanType) {
    super(name, IdentifierKind.constant, type)
    this.value = value
  }

  /**
   * Returns the constant's numeric value.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerKonstante.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L467|Original Javascript source code}
   */
  getValue(): number {
    return this.value
  }
}

/**
 * Stores a variable or parameter and its stack-frame offset.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L472|Original Javascript source code}
 */
class FrameIdentifier extends Identifier {
  /**
   * Stack-frame offset assigned to the variable or parameter.
   */
  declare offset: number

  /**
   * Creates a frame-relative identifier at the supplied offset.
   *
   * @param name - Value supplied as name.
   * @param art - Value supplied as art.
   * @param type - Type description to compare.
   * @param offset - Value supplied as offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L473|Original Javascript source code}
   */
  constructor(
    name: string,
    art: number,
    type: TypeDescription,
    offset: number
  ) {
    super(name, art, type)
    this.offset = offset
  }

  /**
   * Returns the identifier's stack-frame offset.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L478|Original Javascript source code}
   */
  getOffset(): number {
    return this.offset
  }

  /**
   * Shifts the identifier's offset by the given amount.
   *
   * @param delta - Value supplied as delta.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L482|Original Javascript source code}
   */
  increaseOffset(delta: number): void {
    this.offset += delta
  }
}

/**
 * Stores a method's frame size, parameters, locals, and statements.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L6|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L487|Original Javascript source code}
 */
class MethodIdentifier extends Identifier {
  /**
   * Number of words reserved for the method frame.
   */
  declare length: number

  /**
   * Local identifier table keyed by source name.
   */
  declare identifiers: Map<string, FrameIdentifier>

  /**
   * Formal parameters in declaration order.
   */
  declare parameterList: FrameIdentifier[]

  /**
   * Parsed statements in the method body.
   */
  declare instructions: Statement[]

  /**
   * Stores the parsed signature, frame size, locals, and method body.
   *
   * @param name - Value supplied as name.
   * @param length - Value supplied as länge.
   * @param type - Type description to compare.
   * @param identifiers - Identifier to use.
   * @param parameterList - Value supplied as parameterliste.
   * @param instructions - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L488|Original Javascript source code}
   */
  constructor(
    name: string,
    length: number,
    type: VoidType,
    identifiers: Map<string, FrameIdentifier>,
    parameterList: FrameIdentifier[],
    instructions: Statement[]
  ) {
    super(name, IdentifierKind.method, type)
    this.length = length
    this.identifiers = identifiers
    this.parameterList = parameterList
    this.instructions = instructions
  }

  /**
   * Returns the number of words reserved by the method frame.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L496|Original Javascript source code}
   */
  getFrameSize(): number {
    return this.length
  }

  /**
   * Returns the method's local-variable symbol table.
   *
   * @returns The generated Map<string, BezeichnerFrame> result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L26|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L500|Original Javascript source code}
   */
  getLocalIdentifiers(): Map<string, FrameIdentifier> {
    return this.identifiers
  }

  /**
   * Returns the method's formal parameters in declaration order.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L30|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L504|Original Javascript source code}
   */
  getParameterList(): FrameIdentifier[] {
    return this.parameterList
  }

  /**
   * Returns the parsed statements in the method body.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L34|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L508|Original Javascript source code}
   */
  getInstructions(): Statement[] {
    return this.instructions
  }
}

/**
 * Token identifiers shared by the pseudocode scanner and parsers.
 */
const ScannerToken: Record<string, number> = {
  eof: 0,
  illegal: 1,
  identifiers: 2,
  number: 3,
  line: 4,
  programToken: 10,
  endProgramToken: 11,
  variableToken: 12,
  arrayToken: 13,
  ifToken: 20,
  thenToken: 21,
  elseIfToken: 22,
  elseToken: 23,
  endIfToken: 24,
  repeatToken: 30,
  whileToken: 31,
  endRepeatToken: 32,
  untilToken: 33,
  countToken: 35,
  fromToken: 36,
  stepToken: 37,
  endCountToken: 38,
  forToken: 40,
  allToken: 41,
  inToken: 42,
  endForToken: 43,
  switchToken: 45,
  caseToken: 46,
  endSwitchToken: 47,
  arrow: 48,
  colon: 50,
  dot: 51,
  comma: 52,
  assignment: 53,
  plus: 54,
  minus: 55,
  multiply: 56,
  divide: 57,
  remainder: 58,
  equal: 60,
  notEqual: 61,
  lessThan: 62,
  lessThanOrEqual: 63,
  greaterThan: 64,
  greaterThanOrEqual: 65,
  and: 66,
  or: 67,
  not: 68,
  leftParen: 70,
  rightParen: 71,
  leftBracket: 72,
  rightBracket: 73,
  methodToken: 102,
  endMethodsToken: 103,
  returnToken: 104
}

/**
 * Scans pseudocode text into language tokens and source positions.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L572|Original Javascript source code}
 */
class PseudocodeScanner {
  /**
   * Complete pseudocode source being scanned.
   */
  declare source: string

  /**
   * Zero-based index of the next character in the source.
   */
  declare position: number

  /**
   * One-based source line currently being scanned.
   */
  declare lineNumber: number

  /**
   * Whether extended pseudocode syntax and keywords are enabled.
   */
  declare extended: boolean

  /**
   * Current character read from the source.
   */
  declare ch: string

  /**
   * Numeric value of the most recently scanned integer token.
   */
  declare numericValue: number

  /**
   * Text of the most recently scanned identifier or keyword.
   */
  declare name: string

  /**
   * Initializes scanning for source text in the selected language mode.
   *
   * @param source - Pseudocode source text.
   * @param extended - Whether extended pseudocode syntax is enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L67|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L573|Original Javascript source code}
   */
  constructor(source: string, extended: boolean) {
    this.source = source
    this.position = 0
    this.lineNumber = 1
    this.extended = extended
    this.ch = ''
    this.numericValue = 0
    this.name = ''
    this.nextCharacter()
  }

  /**
   * Advances by one source character and tracks line boundaries.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L75|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L584|Original Javascript source code}
   */
  nextCharacter(): void {
    if (this.position < this.source.length) {
      this.ch = this.source.charAt(this.position)
      this.position += 1
      if (this.ch == '\n') {
        this.lineNumber += 1
      }
    } else {
      this.ch = ''
    }
  }

  /**
   * Reads an identifier and returns its keyword token when recognized.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L86|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L596|Original Javascript source code}
   */
  Identifier(): number {
    let start = this.position - 1
    let length = 0
    let upperChar = this.ch.toUpperCase()
    while (
      ('A' <= upperChar && upperChar <= 'Z') ||
      ('0' <= this.ch && this.ch <= '9') ||
      upperChar == 'Ä' ||
      upperChar == 'Ö' ||
      upperChar == 'Ü' ||
      this.ch == 'ß' ||
      this.ch == '_'
    ) {
      this.nextCharacter()
      upperChar = this.ch.toUpperCase()
      length += 1
    }
    this.name = this.source.slice(start, start + length)
    if (tokenList.isIdentifier(this.name, this.extended)) {
      return tokenList.getTokenValue(this.name)
    } else {
      return ScannerToken.identifiers
    }
  }

  /**
   * Skips a line comment, including its terminating newline.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L103|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L621|Original Javascript source code}
   */
  skipComment(): void {
    while (this.ch != '\n' && this.ch != '') {
      this.nextCharacter()
    }
    this.nextCharacter()
  }

  /**
   * Reads a decimal integer into the scanner's current numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L111|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L628|Original Javascript source code}
   */
  readNumber(): void {
    this.numericValue = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.numericValue = this.numericValue * 10 + Number.parseInt(this.ch)
      this.nextCharacter()
    }
  }

  /**
   * Returns the next token, skipping horizontal whitespace and comments.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L120|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L636|Original Javascript source code}
   */
  nextToken(): number {
    while (this.ch == ' ' || this.ch == '\t' || this.ch == '\r') {
      this.nextCharacter()
    }
    if (this.ch == '') {
      this.nextCharacter()
      return ScannerToken.eof
    } else if (this.ch == '\n') {
      this.nextCharacter()
      return ScannerToken.line
    } else if (this.ch == ':') {
      this.nextCharacter()
      return ScannerToken.colon
    } else if (this.ch == '.') {
      this.nextCharacter()
      return ScannerToken.dot
    } else if (this.ch == ',') {
      this.nextCharacter()
      return ScannerToken.comma
    } else if (this.ch == '+') {
      this.nextCharacter()
      return ScannerToken.plus
    } else if (this.ch == '-') {
      this.nextCharacter()
      if ((this.ch as string) == '>') {
        this.nextCharacter()
        return ScannerToken.arrow
      } else {
        return ScannerToken.minus
      }
    } else if (this.ch == '*') {
      this.nextCharacter()
      return ScannerToken.multiply
    } else if (this.ch == '/') {
      this.nextCharacter()
      if (this.ch == '/') {
        this.skipComment()
        return ScannerToken.line
      } else {
        return ScannerToken.divide
      }
    } else if (this.ch == '%') {
      this.nextCharacter()
      return ScannerToken.remainder
    } else if (this.ch == '=') {
      this.nextCharacter()
      if ((this.ch as string) == '=') {
        this.nextCharacter()
        return ScannerToken.equal
      } else {
        return ScannerToken.assignment
      }
    } else if (this.ch == '<') {
      this.nextCharacter()
      if ((this.ch as string) == '=') {
        this.nextCharacter()
        return ScannerToken.lessThanOrEqual
      } else if ((this.ch as string) == '>') {
        this.nextCharacter()
        return ScannerToken.notEqual
      } else {
        return ScannerToken.lessThan
      }
    } else if (this.ch == '>') {
      this.nextCharacter()
      if ((this.ch as string) == '=') {
        this.nextCharacter()
        return ScannerToken.greaterThanOrEqual
      } else {
        return ScannerToken.greaterThan
      }
    } else if (this.ch == '!') {
      this.nextCharacter()
      if ((this.ch as string) == '=') {
        this.nextCharacter()
        return ScannerToken.notEqual
      } else {
        return ScannerToken.illegal
      }
    } else if (this.ch == '(') {
      this.nextCharacter()
      return ScannerToken.leftParen
    } else if (this.ch == ')') {
      this.nextCharacter()
      return ScannerToken.rightParen
    } else if (this.ch == '[') {
      this.nextCharacter()
      return ScannerToken.leftBracket
    } else if (this.ch == ']') {
      this.nextCharacter()
      return ScannerToken.rightBracket
    } else if ('0' <= this.ch && this.ch <= '9') {
      this.readNumber()
      return ScannerToken.number
    } else if (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      this.ch.toUpperCase() == 'Ä' ||
      this.ch.toUpperCase() == 'Ö' ||
      this.ch.toUpperCase() == 'Ü' ||
      this.ch == 'ß'
    ) {
      return this.Identifier()
    }
    this.nextCharacter()
    return ScannerToken.illegal
  }

  /**
   * Returns the most recently scanned identifier.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L248|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L744|Original Javascript source code}
   */
  getIdentifier(): string {
    return this.name
  }

  /**
   * Returns the value of the most recently scanned integer.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L252|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L748|Original Javascript source code}
   */
  getNumber(): number {
    return this.numericValue
  }

  /**
   * Returns the current absolute position in the source text.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L256|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L752|Original Javascript source code}
   */
  getPosition(): number {
    return this.position
  }

  /**
   * Returns the current one-based source line.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L260|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L756|Original Javascript source code}
   */
  getLine(): number {
    return this.lineNumber
  }
}

/**
 * Maps reserved pseudocode words to their scanner token identifiers.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L761|Original Javascript source code}
 */
class TextToken {
  /**
   * Lookup table mapping reserved pseudocode words to scanner tokens.
   */
  declare tokenTable: Map<string, number>

  /**
   * Builds the reserved-word lookup table for pseudocode tokens.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L762|Original Javascript source code}
   */
  constructor() {
    this.tokenTable = new Map()
    this.tokenTable.set('programm', ScannerToken.programToken)
    this.tokenTable.set('endeprogramm', ScannerToken.endProgramToken)
    this.tokenTable.set('attribut', ScannerToken.variableToken)
    this.tokenTable.set('var', ScannerToken.variableToken)
    this.tokenTable.set('falls', ScannerToken.ifToken)
    this.tokenTable.set('dann', ScannerToken.thenToken)
    this.tokenTable.set('sonstfalls', ScannerToken.elseIfToken)
    this.tokenTable.set('sonst', ScannerToken.elseToken)
    this.tokenTable.set('endefalls', ScannerToken.endIfToken)
    this.tokenTable.set('wiederhole', ScannerToken.repeatToken)
    this.tokenTable.set('solange', ScannerToken.whileToken)
    this.tokenTable.set('endewiederhole', ScannerToken.endRepeatToken)
    this.tokenTable.set('bis', ScannerToken.untilToken)
    this.tokenTable.set('zähle', ScannerToken.countToken)
    this.tokenTable.set('von', ScannerToken.fromToken)
    this.tokenTable.set('schritt', ScannerToken.stepToken)
    this.tokenTable.set('endezähle', ScannerToken.endCountToken)
    this.tokenTable.set('für', ScannerToken.forToken)
    this.tokenTable.set('alle', ScannerToken.allToken)
    this.tokenTable.set('jedes', ScannerToken.allToken)
    this.tokenTable.set('in', ScannerToken.inToken)
    this.tokenTable.set('endefür', ScannerToken.endForToken)
    this.tokenTable.set('unterscheide', ScannerToken.switchToken)
    this.tokenTable.set('fall', ScannerToken.caseToken)
    this.tokenTable.set('endeunterscheide', ScannerToken.endSwitchToken)
    this.tokenTable.set('und', ScannerToken.and)
    this.tokenTable.set('oder', ScannerToken.or)
    this.tokenTable.set('nicht', ScannerToken.not)
    this.tokenTable.set('FELD', ScannerToken.arrayToken)

    this.tokenTable.set('methode', ScannerToken.methodToken)
    this.tokenTable.set('endemethode', ScannerToken.endMethodsToken)
    this.tokenTable.set('return', ScannerToken.returnToken)
  }

  /**
   * Checks whether a word is reserved in the selected language mode.
   *
   * @param name - Value supplied as name.
   * @param extended - Whether extended pseudocode syntax is enabled.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L48|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L802|Original Javascript source code}
   */
  isIdentifier(name: string, extended: boolean): boolean {
    const token = this.tokenTable.get(name)
    return token !== undefined && (extended || token < ScannerToken.methodToken)
  }

  /**
   * Returns the token value associated with a reserved word.
   *
   * @param name - Value supplied as name.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L52|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L809|Original Javascript source code}
   */
  getTokenValue(name: string): number {
    return this.tokenTable.get(name) ?? ScannerToken.illegal
  }
}

/**
 * Shared lookup table for pseudocode keywords.
 */
const tokenList = new TextToken()

/**
 * Shared scanner state and recovery helpers for pseudocode parsers.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L6|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L816|Original Javascript source code}
 */
class PseudocodeParserBase {
  /**
   * Accumulator for generated labels, instructions, and operands.
   */
  declare output: CodeStorage

  /**
   * Scanner that supplies tokens and source positions.
   */
  declare scanner: PseudocodeScanner

  /**
   * Error collector used for diagnostics.
   */
  declare errorManager: ErrorManager

  /**
   * Scanner token currently being parsed.
   */
  declare currentToken: number

  /**
   * Name declared in the `programm` header.
   */
  declare programName: string

  /**
   * Table of types and declared global identifiers.
   */
  declare identifiers: Map<string, Identifier>

  /**
   * Initializes shared parser state, built-in types, and boolean constants.
   *
   * @param text - Pseudocode source text.
   * @param f - Error manager used to report diagnostics.
   * @param extended - Whether extended pseudocode syntax is enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L817|Original Javascript source code}
   */
  constructor(text: string, f: ErrorManager, extended: boolean) {
    this.output = new CodeStorage()
    this.scanner = new PseudocodeScanner(text, extended)
    this.errorManager = f
    this.currentToken = this.scanner.nextToken()
    this.programName = ''
    this.identifiers = new Map()
    this.identifiers.set(
      'GANZZAHL',
      new Identifier('GANZZAHL', IdentifierKind.type, new IntegerType())
    )
    this.identifiers.set(
      'WAHRHEITSWERT',
      new Identifier('WAHRHEITSWERT', IdentifierKind.type, new BooleanType())
    )
    this.identifiers.set(
      'WAHR',
      new ConstantIdentifier('WAHR', 1, new BooleanType())
    )
    this.identifiers.set(
      'FALSCH',
      new ConstantIdentifier('FALSCH', 0, new BooleanType())
    )
  }

  //public abstract String Parse();

  /**
   * Reports whether the current token closes the active statement block.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L28|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L844|Original Javascript source code}
   */
  isBlockEnd(): boolean {
    return (
      this.currentToken == ScannerToken.elseToken ||
      this.currentToken == ScannerToken.elseIfToken ||
      this.currentToken == ScannerToken.endIfToken ||
      this.currentToken == ScannerToken.endRepeatToken ||
      this.currentToken == ScannerToken.endCountToken ||
      this.currentToken == ScannerToken.untilToken ||
      this.currentToken == ScannerToken.caseToken ||
      this.currentToken == ScannerToken.endSwitchToken ||
      this.currentToken == ScannerToken.endForToken ||
      this.currentToken == ScannerToken.endMethodsToken ||
      this.currentToken == ScannerToken.endProgramToken
    )
  }

  /**
   * Discards tokens through the end of the current source line.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L42|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L860|Original Javascript source code}
   */
  skipToLine(): void {
    while (
      this.currentToken != ScannerToken.line &&
      this.currentToken != ScannerToken.eof
    ) {
      this.currentToken = this.scanner.nextToken()
    }
  }
}

/**
 * Parses the simple pseudocode language and emits assembler instructions.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L8|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L870|Original Javascript source code}
 */
export class PseudocodeParser extends PseudocodeParserBase {
  /**
   * Stack offset currently assigned to the next temporary helper.
   */
  declare currentHelperPlace: number

  /**
   * Lowest stack offset reached by temporary helpers.
   */
  declare maximumHelperPlace: number

  /**
   * Names of global helper variables generated for loop results.
   */
  declare helperIdentifiers: Set<string>

  /**
   * Temporary loop identifiers currently active in nested constructs.
   */
  declare helperStack: Identifier[]

  /**
   * Creates a parser for the simple pseudocode syntax.
   *
   * @param text - Pseudocode source text.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L871|Original Javascript source code}
   */
  constructor(text: string, f: ErrorManager) {
    super(text, f, false)
    this.currentHelperPlace = 0
    this.maximumHelperPlace = 0
    this.helperIdentifiers = new Set()
    this.helperStack = []
  }

  /**
   * Parses the simple program and returns its generated assembler.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L879|Original Javascript source code}
   */
  parse(): string {
    this.parseProgram()
    this.emitVariables()
    return this.output.getAssembler()
  }

  /**
   * Resolves a name against temporary loop variables and declared identifiers.
   *
   * @param name - Value supplied as name.
   *
   * @returns The requested value, or `undefined` if it could not be found.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L25|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L885|Original Javascript source code}
   */
  findIdentifier(name: string): Identifier | null | undefined {
    for (let i = 0; i < this.helperStack.length; i += 1) {
      const fullName = this.helperStack[i].getName()
      const index = fullName.indexOf('$')
      if (name == fullName.slice(0, index)) {
        return this.helperStack[i]
      }
    }
    if (this.identifiers.has(name)) {
      return this.identifiers.get(name)
    }
    return null
  }

  /**
   * Parses the program header, declarations, and executable block.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L37|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L899|Original Javascript source code}
   */
  parseProgram(): void {
    if (this.currentToken == ScannerToken.programToken) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken == ScannerToken.identifiers) {
        this.programName = this.scanner.getIdentifier()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Bezeichner erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Neue Zeile erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      while (
        this.currentToken == ScannerToken.variableToken ||
        this.currentToken == ScannerToken.line
      ) {
        if (this.currentToken == ScannerToken.variableToken) {
          this.parseVariableDeclaration()
        } else {
          this.currentToken = this.scanner.nextToken()
        }
      }
      if (this.currentToken != ScannerToken.endProgramToken) {
        this.parseBlock()
        if (this.currentToken != ScannerToken.endProgramToken) {
          this.errorManager.addError(
            "'endeprogramm' erwartet",
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
      }
      if (this.currentToken == ScannerToken.endProgramToken) {
        this.currentToken = this.scanner.nextToken()
      }
      while (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken()
      }
      if (this.currentToken != ScannerToken.eof) {
        this.errorManager.addError(
          'unzulässige Zeichen am Programmende',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
    } else {
      this.errorManager.addError(
        "'programm' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.output.addInstruction('HALT', '')
  }

  /**
   * Parses variable declarations and assigns storage to declared names.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L84|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L962|Original Javascript source code}
   */
  parseVariableDeclaration(): void {
    let name
    let names = []
    let type = new IntegerType()

    this.currentToken = this.scanner.nextToken() //Skip var // attribut
    if (this.currentToken != ScannerToken.identifiers) {
      this.errorManager.addError(
        'Bezeichner erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      this.skipToLine()
      this.currentToken = this.scanner.nextToken() //Skip '\n'
    } else {
      do {
        name = this.scanner.getIdentifier()
        if (this.identifiers.has(name) || names.indexOf(name) != -1) {
          this.errorManager.addError(
            'Bezeichner schon vereinbart',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        } else {
          names.push(name)
        }
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == ScannerToken.comma) {
          this.currentToken = this.scanner.nextToken() //Skip ','
        }
      } while (this.currentToken == ScannerToken.identifiers)
      if (this.currentToken == ScannerToken.colon) {
        this.currentToken = this.scanner.nextToken() //Skip ':'
        name = this.scanner.getIdentifier()
        if (this.currentToken == ScannerToken.identifiers) {
          if (
            !this.identifiers.has(name) ||
            this.identifiers.get(name)?.getKind() != IdentifierKind.type
          ) {
            this.errorManager.addError(
              'Typenbezeichner erwartet',
              this.scanner.getLine(),
              this.scanner.getPosition()
            )
          } else {
            type = this.identifiers.get(name)?.getType() ?? type
          }
          this.currentToken = this.scanner.nextToken() //Skip Typ
        } else if (this.currentToken == ScannerToken.arrayToken) {
          this.currentToken = this.scanner.nextToken()
          let elementType = new IntegerType()
          let elementCount = 10 //Dummywert
          if (this.currentToken == ScannerToken.lessThan) {
            this.currentToken = this.scanner.nextToken()
            if (this.currentToken == ScannerToken.identifiers) {
              name = this.scanner.getIdentifier()
              if (
                !this.identifiers.has(name) ||
                this.identifiers.get(name)?.getKind() != IdentifierKind.type
              ) {
                this.errorManager.addError(
                  'Typenbezeichner erwartet',
                  this.scanner.getLine(),
                  this.scanner.getPosition()
                )
              } else {
                elementType =
                  this.identifiers.get(name)?.getType() ?? elementType
              }
              this.currentToken = this.scanner.nextToken()
              if (this.currentToken == ScannerToken.greaterThan) {
                this.currentToken = this.scanner.nextToken()
                if (this.currentToken == ScannerToken.leftBracket) {
                  this.currentToken = this.scanner.nextToken()
                  if (this.currentToken == ScannerToken.number) {
                    let number = this.scanner.getNumber()
                    if (number > 0 && number <= 32767) {
                      elementCount = number
                    } else {
                      this.errorManager.addError(
                        'Die Elementanzahl muss größer 0 und kleiner als 32768 sein.',
                        this.scanner.getLine(),
                        this.scanner.getPosition()
                      )
                    }
                    this.currentToken = this.scanner.nextToken()
                    if (this.currentToken == ScannerToken.rightBracket) {
                      this.currentToken = this.scanner.nextToken()
                    } else {
                      this.errorManager.addError(
                        "']' erwartet",
                        this.scanner.getLine(),
                        this.scanner.getPosition()
                      )
                      this.skipToLine()
                    }
                  } else {
                    this.errorManager.addError(
                      'Zahl erwartet',
                      this.scanner.getLine(),
                      this.scanner.getPosition()
                    )
                    this.skipToLine()
                  }
                } else {
                  this.errorManager.addError(
                    "'[' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPosition()
                  )
                  this.skipToLine()
                }
              } else {
                this.errorManager.addError(
                  "'>' erwartet",
                  this.scanner.getLine(),
                  this.scanner.getPosition()
                )
                this.skipToLine()
              }
            }
          } else {
            this.errorManager.addError(
              "'<' erwartet",
              this.scanner.getLine(),
              this.scanner.getPosition()
            )
            this.skipToLine()
          }
          type = new ArrayType(elementCount, elementType)
        } else {
          this.errorManager.addError(
            'Typenbezeichner erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
          this.skipToLine()
        }
        this.currentToken = this.scanner.nextToken() //Skip '\n'
      } else {
        this.errorManager.addError(
          "':' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
        this.skipToLine()
        this.currentToken = this.scanner.nextToken() //Skip '\n'
      }
    }
    for (const n of names) {
      this.identifiers.set(n, new Identifier(n, IdentifierKind.variable, type))
    }
  }

  /**
   * Parses statements until a token closes the current block.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L189|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1115|Original Javascript source code}
   */
  parseBlock(): void {
    while (!this.isBlockEnd() && this.currentToken != ScannerToken.eof) {
      if (this.currentToken != ScannerToken.line) {
        this.output.addLabel('#Zeile ' + this.scanner.getLine())
      }
      if (this.currentToken == ScannerToken.identifiers) {
        this.parseAssignment()
      } else if (this.currentToken == ScannerToken.ifToken) {
        this.ConditionalStatement()
      } else if (this.currentToken == ScannerToken.repeatToken) {
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == ScannerToken.whileToken) {
          this.currentToken = this.scanner.nextToken()
          this.WhileStatement()
        } else {
          this.UntilStatement()
        }
      } else if (this.currentToken == ScannerToken.countToken) {
        this.CountStatement()
      } else if (this.currentToken == ScannerToken.forToken) {
        this.ForAllStatement()
      } else if (this.currentToken == ScannerToken.switchToken) {
        this.MultipleChoiceStatement()
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken()
      } else if (!this.isBlockEnd()) {
        this.errorManager.addError(
          "'\n' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
        if (
          this.currentToken != ScannerToken.identifiers &&
          this.currentToken != ScannerToken.ifToken &&
          this.currentToken != ScannerToken.repeatToken &&
          this.currentToken != ScannerToken.countToken
        ) {
          this.currentToken = this.scanner.nextToken() // Skip was auch immer
        }
      }
    }
  }

  /**
   * Parses an assignment statement and emits its machine operations.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L226|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1159|Original Javascript source code}
   */
  parseAssignment(): void {
    let resultName = this.scanner.getIdentifier()
    this.currentToken = this.scanner.nextToken()
    let identifier = this.findIdentifier(resultName)
    if (identifier == null) {
      this.errorManager.addError(
        'Unbekannte Variable ' + resultName,
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      identifier = new Identifier(
        resultName,
        IdentifierKind.variable,
        this.currentToken == ScannerToken.leftBracket
          ? new ArrayType(10, new IntegerType())
          : new IntegerType()
      )
    } else {
      if (identifier.getKind() != IdentifierKind.variable) {
        this.errorManager.addError(
          'Variable erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
    }
    let target = new VariableAttribute(
      this.output,
      identifier.getType(),
      identifier.getName()
    )
    let indexed = this.currentToken == ScannerToken.leftBracket
    let elementType: TypeDescription = new IntegerType()

    if (indexed) {
      const resultType = target.getType()
      if (!(resultType instanceof ArrayType)) {
        this.errorManager.addError(
          'Feld erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      } else {
        elementType = resultType.getElementType()
      }
      this.currentToken = this.scanner.nextToken()
      let indexValue = this.parseExpression()
      if (indexValue.getType().getType() != Type.integer) {
        this.errorManager.addError(
          'Ganze Zahl erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      indexValue.load()
      target.loadAddress(true)
      this.currentHelperPlace += 1
      if (this.currentHelperPlace > this.maximumHelperPlace) {
        this.maximumHelperPlace = this.currentHelperPlace
      }
      this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
      target = new VariableAttribute(
        this.output,
        target.getType(),
        'hi$' + this.currentHelperPlace
      )
      if (this.currentToken == ScannerToken.rightBracket) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          "']' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
    }
    if (this.currentToken == ScannerToken.assignment) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'=' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      if (this.currentToken == ScannerToken.equal) //'=='
      {
        this.currentToken = this.scanner.nextToken()
      }
    }
    let value = this.parseExpression()
    let calculationType = value.getType()
    if (indexed) {
      value.load()
      if (!elementType.isTypeEqual(calculationType)) {
        this.errorManager.addError(
          'Elementtyp erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      this.output.addInstruction(
        'STORE',
        '(hi$' + this.currentHelperPlace + ')'
      )
      this.currentHelperPlace -= 1
    } else {
      if (target.getType() instanceof ArrayType) {
        let resultType = target.getType()
        if (value.getType().getType() != Type.array) {
          this.errorManager.addError(
            'Feld erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        } else {
          let valueType = value.getType()
          if (
            valueType.getMemoryRequirement() !=
            resultType.getMemoryRequirement()
          ) {
            this.errorManager.addError(
              'Die Felder müssen gleiche Länge haben',
              this.scanner.getLine(),
              this.scanner.getPosition()
            )
          } else if (valueType.getType() != resultType.getType()) {
            this.errorManager.addError(
              'Die Felder müssen gleichen Elementtyp haben',
              this.scanner.getLine(),
              this.scanner.getPosition()
            )
          }
        }
        if (resultType.getMemoryRequirement() == 1) {
          value.load()
          this.output.addInstruction('STORE', resultName)
        } else {
          if (this.maximumHelperPlace < 2) {
            this.maximumHelperPlace = 2
          }
          value.loadAddress(false)
          this.output.addInstruction('STORE', 'hi$1')
          target.loadAddress(false)
          this.output.addInstruction('STORE', 'hi$2')
          this.output.addInstruction('LOAD', '(hi$1)')
          this.output.addInstruction('STORE', '(hi$2)')
          for (let i = 2; i <= resultType.getMemoryRequirement(); i += 1) {
            this.output.addInstruction('LOAD', 'hi$1')
            this.output.addInstruction('ADDI', '1')
            this.output.addInstruction('STORE', 'hi$1')
            this.output.addInstruction('LOAD', 'hi$2')
            this.output.addInstruction('ADDI', '1')
            this.output.addInstruction('STORE', 'hi$2')
            this.output.addInstruction('LOAD', '(hi$1)')
            this.output.addInstruction('STORE', '(hi$2)')
          }
        }
      } else {
        value.load()
        if (!target.getType().isTypeEqual(calculationType)) {
          this.errorManager.addError(
            'gleiche Typen erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
        this.output.addInstruction('STORE', identifier.getName())
      }
    }
  }

  /**
   * Parses the lowest-precedence boolean expression.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L337|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1323|Original Javascript source code}
   */
  parseExpression(): Attribute {
    let comparison = this.parseAndExpression()
    if (this.currentToken == ScannerToken.or) {
      if (comparison.getType().getType() != Type.boolean) {
        this.errorManager.addError(
          'Wahrheitswert erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      let condition = ConditionAttribute.createCondition(
        comparison,
        this.output
      )
      while (this.currentToken == ScannerToken.or) {
        this.currentToken = this.scanner.nextToken()
        const otherList = condition.fixAndGetJumpList(false) //linker Operand falsch
        comparison = this.parseAndExpression()
        if (comparison.getType().getType() != Type.boolean) {
          this.errorManager.addError(
            'Wahrheitswert erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
        condition = ConditionAttribute.createCondition(comparison, this.output)
        condition.appendJumps(true, otherList) //Liste für wahr an rechten Operanden anfügen
      }
      return condition
    }
    return comparison
  }

  /**
   * Parses a conjunction expression.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L362|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1352|Original Javascript source code}
   */
  parseAndExpression(): Attribute {
    let comparison = this.parseComparisonExpression()
    if (this.currentToken == ScannerToken.and) {
      if (comparison.getType().getType() != Type.boolean) {
        this.errorManager.addError(
          'Wahrheitswert erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      let condition = ConditionAttribute.createCondition(
        comparison,
        this.output
      )
      while (this.currentToken == ScannerToken.and) {
        this.currentToken = this.scanner.nextToken()
        const otherList = condition.fixAndGetJumpList(true) //linker Operand wahr
        comparison = this.parseComparisonExpression()
        if (comparison.getType().getType() != Type.boolean) {
          this.errorManager.addError(
            'Wahrheitswert erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
        condition = ConditionAttribute.createCondition(comparison, this.output)
        condition.appendJumps(false, otherList) //Liste für falsch an rechten Operanden anfügen
      }
      return condition
    }
    return comparison
  }

  /**
   * Parses a comparison expression.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L387|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1381|Original Javascript source code}
   */
  parseComparisonExpression(): Attribute {
    let leftExpression = this.parseAdditiveExpression()
    let operand = ''
    if (this.currentToken == ScannerToken.equal) {
      operand = 'JMPZ'
    } else if (this.currentToken == ScannerToken.notEqual) {
      operand = 'JMPNZ'
    } else if (this.currentToken == ScannerToken.lessThan) {
      operand = 'JMPN'
    } else if (this.currentToken == ScannerToken.lessThanOrEqual) {
      operand = 'JMPNP'
    } else if (this.currentToken == ScannerToken.greaterThan) {
      operand = 'JMPP'
    } else if (this.currentToken == ScannerToken.greaterThanOrEqual) {
      operand = 'JMPNN'
    } else {
      return leftExpression
    }
    let used = 0
    if (leftExpression instanceof LoadedAttribute) {
      this.currentHelperPlace += 1
      if (this.currentHelperPlace > this.maximumHelperPlace) {
        this.maximumHelperPlace = this.currentHelperPlace
      }
      this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
      leftExpression = new VariableAttribute(
        this.output,
        leftExpression.getType(),
        'hi$' + this.currentHelperPlace
      )
      used = 1
    }
    this.currentToken = this.scanner.nextToken()
    let rightExpression = this.parseAdditiveExpression()
    if (
      leftExpression.getType().getType() != Type.integer &&
      leftExpression.getType().getType() != Type.boolean
    ) {
      this.errorManager.addError(
        'Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    } else if (
      !leftExpression.getType().isTypeEqual(rightExpression.getType())
    ) {
      this.errorManager.addError(
        'gleiche Typen erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    if (rightExpression instanceof ConditionAttribute) {
      rightExpression.load()
      rightExpression = new LoadedAttribute(
        this.output,
        rightExpression.getType()
      )
    }
    if (rightExpression instanceof LoadedAttribute) {
      this.currentHelperPlace += 1
      if (this.currentHelperPlace > this.maximumHelperPlace) {
        this.maximumHelperPlace = this.currentHelperPlace
      }
      this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
      rightExpression = new VariableAttribute(
        this.output,
        rightExpression.getType(),
        'hi$' + this.currentHelperPlace
      )
      used += 1
    }
    leftExpression.load()
    rightExpression.applyOperation('CMP')
    this.currentHelperPlace -= used
    this.output.addInstruction(operand, 'M$')
    leftExpression = new ConditionAttribute(
      this.output,
      this.output.getCodePosition()
    )
    return leftExpression
  }

  /**
   * Parses addition and subtraction expressions.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L451|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1459|Original Javascript source code}
   */
  parseAdditiveExpression(): Attribute {
    let leftSummand = this.parseMultiplicativeExpression()
    while (
      this.currentToken == ScannerToken.plus ||
      this.currentToken == ScannerToken.minus
    ) {
      let operand = ''
      if (this.currentToken == ScannerToken.plus) {
        operand = 'ADD'
      } else if (this.currentToken == ScannerToken.minus) {
        operand = 'SUB'
      }
      let used = 0
      if (leftSummand instanceof LoadedAttribute) {
        this.currentHelperPlace += 1
        if (this.currentHelperPlace > this.maximumHelperPlace) {
          this.maximumHelperPlace = this.currentHelperPlace
        }
        this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
        leftSummand = new VariableAttribute(
          this.output,
          leftSummand.getType(),
          'hi$' + this.currentHelperPlace
        )
        used = 1
      }
      this.currentToken = this.scanner.nextToken()
      let rightSummand = this.parseMultiplicativeExpression()
      if (
        rightSummand.getType().getType() != Type.integer ||
        leftSummand.getType().getType() != Type.integer
      ) {
        this.errorManager.addError(
          "'+' und '-' nur für ganze Zahlen möglich",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (
        rightSummand instanceof LoadedAttribute &&
        operand == 'ADD'
      ) // Abkürzung bei Kommutativität
      {
        leftSummand.applyOperation(operand)
      } else {
        if (rightSummand instanceof LoadedAttribute) {
          this.currentHelperPlace += 1
          if (this.currentHelperPlace > this.maximumHelperPlace) {
            this.maximumHelperPlace = this.currentHelperPlace
          }
          this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
          rightSummand = new VariableAttribute(
            this.output,
            rightSummand.getType(),
            'hi$' + this.currentHelperPlace
          )
          used += 1
        }
        leftSummand.load()
        rightSummand.applyOperation(operand)
      }
      leftSummand = new LoadedAttribute(this.output, leftSummand.getType())
      this.currentHelperPlace -= used
    }
    return leftSummand
  }

  /**
   * Parses multiplication, division, and remainder expressions.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L505|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1526|Original Javascript source code}
   */
  parseMultiplicativeExpression(): Attribute {
    let leftFactor = this.parseFactor()
    while (
      this.currentToken == ScannerToken.multiply ||
      this.currentToken == ScannerToken.divide ||
      this.currentToken == ScannerToken.remainder
    ) {
      let operand = ''
      if (this.currentToken == ScannerToken.multiply) {
        operand = 'MUL'
      } else if (this.currentToken == ScannerToken.divide) {
        operand = 'DIV'
      } else if (this.currentToken == ScannerToken.remainder) {
        operand = 'MOD'
      }
      let used = 0
      if (leftFactor instanceof LoadedAttribute) {
        this.currentHelperPlace += 1
        if (this.currentHelperPlace > this.maximumHelperPlace) {
          this.maximumHelperPlace = this.currentHelperPlace
        }
        this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
        leftFactor = new VariableAttribute(
          this.output,
          leftFactor.getType(),
          'hi$' + this.currentHelperPlace
        )
        used = 1
      }
      this.currentToken = this.scanner.nextToken()
      let rightFactor = this.parseFactor()
      if (
        leftFactor.getType().getType() != Type.integer ||
        leftFactor.getType().getType() != Type.integer
      ) {
        this.errorManager.addError(
          "'*', '/' und '%' nur für ganze Zahlen möglich",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (
        rightFactor instanceof LoadedAttribute &&
        operand == 'MUL'
      ) // Abkürzung bei Kommutativität
      {
        leftFactor.applyOperation(operand)
      } else {
        if (rightFactor instanceof LoadedAttribute) {
          this.currentHelperPlace += 1
          if (this.currentHelperPlace > this.maximumHelperPlace) {
            this.maximumHelperPlace = this.currentHelperPlace
          }
          this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
          rightFactor = new VariableAttribute(
            this.output,
            rightFactor.getType(),
            'hi$' + this.currentHelperPlace
          )
          used += 1
        }
        leftFactor.load()
        rightFactor.applyOperation(operand)
      }
      leftFactor = new LoadedAttribute(this.output, new IntegerType())
      this.currentHelperPlace -= used
    }
    return leftFactor
  }

  /**
   * Parses a literal, identifier, grouped expression, or unary expression.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L561|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1596|Original Javascript source code}
   */
  parseFactor(): Attribute {
    let result
    if (this.currentToken == ScannerToken.identifiers) {
      let name = this.scanner.getIdentifier()
      let type = new IntegerType()
      let identifier = this.findIdentifier(name)
      if (identifier == null) {
        this.errorManager.addError(
          'Unbekannter Bezeichner ' + name,
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      } else {
        if (
          identifier.getKind() == IdentifierKind.variable ||
          identifier.getKind() == IdentifierKind.constant
        ) {
          type = identifier.getType()
        } else {
          this.errorManager.addError(
            'Variablenbezeichner oder Konstantenbezeichner erwartet: ' + name,
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
      }
      if (identifier == null) {
        result = new VariableAttribute(this.output, type, name)
      } else {
        if (identifier instanceof ConstantIdentifier) {
          result = new ConstantAttribute(
            this.output,
            type,
            identifier.getValue()
          )
        } else {
          result = new VariableAttribute(
            this.output,
            type,
            identifier.getName()
          )
        }
      }
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken == ScannerToken.leftBracket) {
        if (type instanceof ArrayType) {
          type = type.getElementType()
        } else {
          type = new IntegerType()
          this.errorManager.addError(
            'Feldbezeichner erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
        this.currentToken = this.scanner.nextToken()
        let index = this.parseExpression()
        if (this.currentToken == ScannerToken.rightBracket) {
          this.currentToken = this.scanner.nextToken()
        } else {
          this.errorManager.addError(
            "']' erwartet",
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
          if (!this.isBlockEnd() && this.currentToken != ScannerToken.line) {
            this.currentToken = this.scanner.nextToken() // Skip, um die Quelle abzuarbeiten.
          }
        }
        index.load()
        result.loadAddress(true)
        this.currentHelperPlace += 1
        if (this.currentHelperPlace > this.maximumHelperPlace) {
          this.maximumHelperPlace = this.currentHelperPlace
        }
        this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
        this.output.addInstruction(
          'LOAD',
          '(hi$' + this.currentHelperPlace + ')'
        )
        this.currentHelperPlace -= 1
        result = new LoadedAttribute(this.output, type)
      }
    } else if (this.currentToken == ScannerToken.number) {
      result = new ConstantAttribute(
        this.output,
        new IntegerType(),
        this.scanner.getNumber()
      )
      this.currentToken = this.scanner.nextToken()
    } else if (this.currentToken == ScannerToken.leftParen) {
      this.currentToken = this.scanner.nextToken()
      result = this.parseExpression()
      if (this.currentToken == ScannerToken.rightParen) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          "')' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
        if (!this.isBlockEnd() && this.currentToken != ScannerToken.line) {
          this.currentToken = this.scanner.nextToken() // Skip, um die Quelle abzuarbeiten.
        }
      }
    } else if (this.currentToken == ScannerToken.not) {
      this.currentToken = this.scanner.nextToken()
      result = this.parseFactor()
      if (result.getType().getType() != Type.boolean) {
        this.errorManager.addError(
          'Wahrheitswert erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (result instanceof ConditionAttribute) {
        result.swapJumps()
      } else {
        result.load()
        this.output.addInstruction('ADDI', '1')
        this.output.addInstruction('MODI', '2')
        result = new LoadedAttribute(this.output, new BooleanType())
      }
    } else if (this.currentToken == ScannerToken.plus) {
      this.currentToken = this.scanner.nextToken()
      result = this.parseFactor()
      if (result.getType().getType() != Type.integer) {
        this.errorManager.addError(
          'Ganze Zahl erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
    } else if (this.currentToken == ScannerToken.minus) {
      this.currentToken = this.scanner.nextToken()
      result = this.parseFactor()
      if (result.getType().getType() != Type.integer) {
        this.errorManager.addError(
          'Ganze Zahl erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      let used = 0
      if (result instanceof LoadedAttribute) {
        this.currentHelperPlace += 1
        if (this.currentHelperPlace > this.maximumHelperPlace) {
          this.maximumHelperPlace = this.currentHelperPlace
        }
        this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
        result = new VariableAttribute(
          this.output,
          result.getType(),
          'hi$' + this.currentHelperPlace
        )
        used = 1
      }
      this.output.addInstruction('LOADI', '0')
      result.applyOperation('SUB')
      result = new LoadedAttribute(this.output, result.getType())
      this.currentHelperPlace -= used
    } else {
      this.errorManager.addError(
        "Bezeichner, Zahl 'nicht' oder '(' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      result = new ConstantAttribute(this.output, new IntegerType(), 0)
      if (!this.isBlockEnd()) {
        this.currentToken = this.scanner.nextToken() // Skip, um die Quelle abzuarbeiten.
      }
    }
    return result
  }

  /**
   * Parses a conditional statement and emits its branch structure.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L684|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1760|Original Javascript source code}
   */
  ConditionalStatement(): void {
    let endLabel = this.output.getLabelNumber()
    this.currentToken = this.scanner.nextToken() // Skip falls
    let comparison = this.parseExpression()
    if (comparison.getType().getType() != Type.boolean) {
      this.errorManager.addError(
        'Wahrheitswert erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    let condition = ConditionAttribute.createCondition(comparison, this.output)
    let next = condition.fixAndGetJumpList(true)
    if (this.currentToken == ScannerToken.thenToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'dann' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.parseBlock()
    if (
      this.currentToken == ScannerToken.elseIfToken ||
      this.currentToken == ScannerToken.elseToken
    ) {
      this.output.addInstruction('JMP', 'M$' + endLabel) //Hinter den Rest des Statements springen
    }
    while (this.currentToken == ScannerToken.elseIfToken) {
      condition.fixJumps(next)
      this.currentToken = this.scanner.nextToken() // Skip sonstfalls
      const comparison = this.parseExpression()
      if (comparison.getType().getType() != Type.boolean) {
        this.errorManager.addError(
          'Wahrheitswert erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      condition = ConditionAttribute.createCondition(comparison, this.output)
      next = condition.fixAndGetJumpList(true)
      if (this.currentToken == ScannerToken.thenToken) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          "'dann' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      this.parseBlock()
      if (
        this.currentToken == ScannerToken.elseIfToken ||
        this.currentToken == ScannerToken.elseToken
      ) {
        this.output.addInstruction('JMP', 'M$' + endLabel) //Hinter den Rest des Statements springen
      }
    }
    condition.fixJumps(next)
    if (this.currentToken == ScannerToken.elseToken) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      this.parseBlock()
    }
    this.output.addLabel('M$' + endLabel)
    if (this.currentToken != ScannerToken.endIfToken) {
      this.errorManager.addError(
        "'endefalls' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.currentToken = this.scanner.nextToken()
  }

  /**
   * Parses a selection statement and emits its alternatives.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L759|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1862|Original Javascript source code}
   */
  MultipleChoiceStatement(): void {
    let minimumLabel = Number.MAX_SAFE_INTEGER
    let maximumLabel = Number.MIN_SAFE_INTEGER
    let endLabel = this.output.getLabelNumber()
    let elseLabel = this.output.getLabelNumber()
    let tableLabel = this.output.getLabelNumber()
    let table = new Map()
    let minimumLabelIndex
    let maximumLabelIndex

    this.currentToken = this.scanner.nextToken() //Skip unterscheide
    let selector = this.parseExpression()
    if (selector.getType().getType() != Type.integer) {
      this.errorManager.addError(
        'ganze Zahl erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip unterscheide
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    selector.load()
    this.output.addInstruction('CMPI', '0') //Hier wird maxLabel ergänzt
    maximumLabelIndex = this.output.getCodePosition()
    this.output.addInstruction('JMPP', 'M$' + elseLabel) //Wert größer als der größte Auswahlwert
    this.output.addInstruction('SUBI', '0') //Hier wird minLabel ergänzt
    minimumLabelIndex = this.output.getCodePosition()
    this.output.addInstruction('JMPN', 'M$' + elseLabel) //Wert kleiner als der kleinste Auswahlwert
    this.output.addInstruction('ADDI', 'M$' + tableLabel) //Adresse des Sprungziels
    this.currentHelperPlace += 1
    if (this.currentHelperPlace > this.maximumHelperPlace) {
      this.maximumHelperPlace = this.currentHelperPlace
    }
    this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
    this.output.addInstruction('LOAD', '(hi$' + this.currentHelperPlace + ')') //Adresse laden
    this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
    this.output.addInstruction('JMP', '(hi$' + this.currentHelperPlace + ')') //Zum selektierten Fall springen
    this.currentHelperPlace -= 1
    while (this.currentToken == ScannerToken.caseToken) {
      this.currentToken = this.scanner.nextToken() //Skip fall
      let caseLabel = 'M$' + this.output.getLabelNumber()
      let number = 0
      if (this.currentToken == ScannerToken.number) {
        number = this.scanner.getNumber()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Zahl erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (table.has(number)) {
        this.errorManager.addError(
          'Auswahlwert darf nicht doppelt vorkommen',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      } else {
        table.set(number, caseLabel)
      }
      if (number < minimumLabel) {
        minimumLabel = number
      }
      if (number > maximumLabel) {
        maximumLabel = number
      }
      while (this.currentToken == ScannerToken.comma) {
        this.currentToken = this.scanner.nextToken()
        number = 0
        if (this.currentToken == ScannerToken.number) {
          number = this.scanner.getNumber()
          this.currentToken = this.scanner.nextToken()
        } else {
          this.errorManager.addError(
            'Zahl erwartet',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        }
        if (table.has(number)) {
          this.errorManager.addError(
            'Auswahlwert darf nicht doppelt vorkommen',
            this.scanner.getLine(),
            this.scanner.getPosition()
          )
        } else {
          table.set(number, caseLabel)
        }
        if (number < minimumLabel) {
          minimumLabel = number
        }
        if (number > maximumLabel) {
          maximumLabel = number
        }
      }
      if (this.currentToken == ScannerToken.colon) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          "':' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip unterscheide
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      this.output.addLabel(caseLabel)
      this.parseBlock()
      this.output.addInstruction('JMP', 'M$' + endLabel)
    }
    this.output.addLabel('M$' + elseLabel)
    if (this.currentToken == ScannerToken.elseToken) {
      this.currentToken = this.scanner.nextToken() //Skip sonst
      if (this.currentToken == ScannerToken.colon) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          "':' erwartet",
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
      }
      this.parseBlock()
    }
    this.output.addInstruction('JMP', 'M$' + endLabel)
    if (this.currentToken != ScannerToken.endSwitchToken) {
      this.errorManager.addError(
        "'endeunterscheide' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.currentToken = this.scanner.nextToken() //Skip Blockende

    this.output.setAddressPart(maximumLabelIndex, '' + maximumLabel)
    this.output.setAddressPart(minimumLabelIndex, '' + minimumLabel)

    /* Tabelle aufbauen */
    this.output.addLabel('M$' + tableLabel)
    if (minimumLabel <= maximumLabel) // Es gibt mindestens 1 fall-Statement
    {
      for (let i = minimumLabel; i <= maximumLabel; i += 1) {
        if (table.has(i)) {
          this.output.addInstruction('WORD', table.get(i))
        } else {
          this.output.addInstruction('WORD', 'M$' + elseLabel)
        }
      }
    } else // Es gibt nur sonst
    {
      this.output.addInstruction('WORD', 'M$' + elseLabel)
    }
    this.output.addLabel('M$' + endLabel)
  }

  /**
   * Parses a condition-first loop and emits its loop-back branches.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L906|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2040|Original Javascript source code}
   */
  WhileStatement(): void {
    let startLabel = this.output.getLabelNumber()
    this.output.addLabel('M$' + startLabel)
    let comparison = this.parseExpression()
    if (comparison.getType().getType() != Type.boolean) {
      this.errorManager.addError(
        'Wahrheitswert erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    let condition = ConditionAttribute.createCondition(comparison, this.output)
    const exit = condition.fixAndGetJumpList(true)
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.parseBlock()
    this.output.addInstruction('JMP', 'M$' + startLabel)
    condition.fixJumps(exit)
    if (this.currentToken != ScannerToken.endRepeatToken) {
      this.errorManager.addError(
        "'endewiederhole' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    if (this.isBlockEnd()) // sonst eof
    {
      this.currentToken = this.scanner.nextToken()
    }
  }

  /**
   * Parses a condition-last loop and emits its loop-back branches.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L934|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2078|Original Javascript source code}
   */
  UntilStatement(): void {
    let startLabel = this.output.getLabelNumber()
    this.output.addLabel('M$' + startLabel)
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.parseBlock()
    if (this.currentToken == ScannerToken.untilToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'bis' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    let comparison = this.parseExpression()
    if (comparison.getType().getType() != Type.boolean) {
      this.errorManager.addError(
        'Wahrheitswert erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    let condition = ConditionAttribute.createCondition(comparison, this.output)
    const next = condition.fixAndGetJumpList(true)
    condition.fixJumpsToLabel(next, startLabel)
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
  }

  /**
   * Parses a counted loop and emits its initialization and iteration logic.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L965|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2122|Original Javascript source code}
   */
  CountStatement(): void {
    const startLabel = this.output.getLabelNumber()
    const endLabel = this.output.getLabelNumber()
    let step
    let counterName
    this.currentHelperPlace += 1
    if (this.currentHelperPlace > this.maximumHelperPlace) {
      this.maximumHelperPlace = this.currentHelperPlace
    }
    const endValue = 'hi$' + this.currentHelperPlace
    this.currentToken = this.scanner.nextToken() // Skip zähle
    if (this.currentToken == ScannerToken.identifiers) {
      counterName =
        this.scanner.getIdentifier() + '$' + (this.helperStack.length + 1)
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        'Bezeichner erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      counterName = 'dummy'
    }
    if (this.currentToken == ScannerToken.fromToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'von' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    let value = this.parseExpression()
    if (value.getType().getType() != Type.integer) {
      this.errorManager.addError(
        'ganze Zahl erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    value.load()
    this.output.addInstruction('STORE', counterName)
    if (this.currentToken == ScannerToken.untilToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'bis' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    value = this.parseExpression()
    if (value.getType().getType() != Type.integer) {
      this.errorManager.addError(
        'ganze Zahl erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    value.load()
    this.output.addInstruction('STORE', endValue)
    if (this.currentToken == ScannerToken.stepToken) {
      this.currentToken = this.scanner.nextToken()
      let negative = false
      if (this.currentToken == ScannerToken.plus) {
        this.currentToken = this.scanner.nextToken()
      } else if (this.currentToken == ScannerToken.minus) {
        this.currentToken = this.scanner.nextToken()
        negative = true
      }
      if (this.currentToken == ScannerToken.number) {
        step = this.scanner.getNumber()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Zahl erwartet',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
        step = 1
      }
      if (negative) {
        step = -step
      }
      if (step == 0) {
        this.errorManager.addError(
          'Die Schrittweite darf nicht 0 sein',
          this.scanner.getLine(),
          this.scanner.getPosition()
        )
        step = 1
      }
    } else {
      step = 1
    }
    this.helperStack.unshift(
      new Identifier(counterName, IdentifierKind.constant, new IntegerType())
    )
    this.helperIdentifiers.add(counterName)
    this.output.addLabel('M$' + startLabel)
    this.output.addInstruction('LOAD', counterName)
    this.output.addInstruction('CMP', endValue)
    if (step > 0) {
      this.output.addInstruction('JMPP', 'M$' + endLabel)
    } else {
      this.output.addInstruction('JMPN', 'M$' + endLabel)
    }
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.parseBlock()
    this.output.addInstruction('LOAD', counterName)
    this.output.addInstruction('ADDI', '' + step)
    this.output.addInstruction('JMPV', 'M$' + endLabel)
    this.output.addInstruction('STORE', counterName)
    this.output.addInstruction('JMP', 'M$' + startLabel)
    this.output.addLabel('M$' + endLabel)
    if (this.currentToken != ScannerToken.endCountToken) {
      this.errorManager.addError(
        "'endezähle' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.currentToken = this.scanner.nextToken()
    this.currentHelperPlace -= 1
    this.helperStack.shift()
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
  }

  /**
   * Parses a loop that iterates over all elements in an array.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L1079|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2266|Original Javascript source code}
   */
  ForAllStatement(): void {
    const startLabel = this.output.getLabelNumber()
    const endLabel = this.output.getLabelNumber()
    let elementName
    let type: ArrayType
    this.currentHelperPlace += 1
    if (this.currentHelperPlace > this.maximumHelperPlace) {
      this.maximumHelperPlace = this.currentHelperPlace
    }
    const counterName = 'hi$' + this.currentHelperPlace

    this.currentToken = this.scanner.nextToken() // Skip für
    if (this.currentToken == ScannerToken.allToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'alle' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    if (this.currentToken == ScannerToken.identifiers) {
      elementName =
        this.scanner.getIdentifier() + '$' + (this.helperStack.length + 1)
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        'Bezeichner erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      elementName = 'dummy'
    }
    if (this.currentToken == ScannerToken.inToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'in' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    let value = this.parseExpression()
    const valueType = value.getType()
    if (valueType instanceof ArrayType) {
      type = valueType
    } else {
      this.errorManager.addError(
        'Feld erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
      type = new ArrayType(10, new IntegerType())
    }
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.helperStack.unshift(
      new Identifier(
        elementName,
        IdentifierKind.constant,
        type.getElementType()
      )
    )
    this.helperIdentifiers.add(elementName)
    this.output.addInstruction('LOADI', '0')
    this.output.addInstruction('STORE', counterName)
    this.output.addLabel('M$' + startLabel)
    this.output.addInstruction('LOAD', counterName)
    this.output.addInstruction('CMPI', '' + (type.getMemoryRequirement() - 1))
    this.output.addInstruction('JMPP', 'M$' + endLabel)
    this.output.addInstruction('LOAD', counterName)
    value.loadAddress(true)
    this.currentHelperPlace += 1
    if (this.currentHelperPlace > this.maximumHelperPlace) {
      this.maximumHelperPlace = this.currentHelperPlace
    }
    this.output.addInstruction('STORE', 'hi$' + this.currentHelperPlace)
    this.output.addInstruction('LOAD', '(hi$' + this.currentHelperPlace + ')')
    this.output.addInstruction('STORE', elementName)
    this.currentHelperPlace -= 1
    this.parseBlock()
    this.output.addInstruction('LOAD', counterName)
    this.output.addInstruction('ADDI', '1')
    this.output.addInstruction('JMPV', 'M$' + endLabel)
    this.output.addInstruction('STORE', counterName)
    this.output.addInstruction('JMP', 'M$' + startLabel)
    this.output.addLabel('M$' + endLabel)
    if (this.currentToken != ScannerToken.endForToken) {
      this.errorManager.addError(
        "'endefür' erwartet",
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
    this.currentToken = this.scanner.nextToken()
    this.currentHelperPlace -= 1
    this.helperStack.shift()
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getLine(),
        this.scanner.getPosition()
      )
    }
  }

  /**
   * Emits storage for declared variables after statement parsing completes.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L1165|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2380|Original Javascript source code}
   */
  emitVariables(): void {
    for (let identifier of this.identifiers.values()) {
      if (identifier.getKind() == IdentifierKind.variable) {
        this.output.addLabelAndInstruction(identifier.getName(), 'WORD', '0')
        if (identifier.getType().getMemoryRequirement() > 1) {
          for (
            let i = 2;
            i <= identifier.getType().getMemoryRequirement();
            i += 1
          ) {
            this.output.addInstruction('WORD', '0')
          }
        }
      }
    }
    for (let i = 1; i <= this.maximumHelperPlace; i++) {
      this.output.addLabelAndInstruction('hi$' + i, 'WORD', '0')
    }
    for (let name of this.helperIdentifiers) {
      this.output.addLabelAndInstruction(name, 'WORD', '0')
    }
  }
}

/**
 * Base representation of an expression with its source position.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2400|Original Javascript source code}
 */
abstract class parseExpression {
  /**
   * One-based source position at which this expression starts.
   */
  declare sourcePosition: number

  /**
   * Stores the source position associated with this expression.
   *
   * @param sourcePosition - One-based source file position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2401|Original Javascript source code}
   */
  constructor(sourcePosition: number) {
    this.sourcePosition = sourcePosition
  }

  /**
   * Returns the expression's source position.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2405|Original Javascript source code}
   */
  getSourcePosition(): number {
    return this.sourcePosition
  }

  /**
   * Evaluates this expression node during code generation.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2409|Original Javascript source code}
   */
  abstract execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): Attribute

  /**
   * Execute the Abarbeiten2 operation.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   * @param _ergebnisfeld - Value supplied as ergebnisfeld.
   *
   * @returns The generated Attribut result.
   */
  execute2(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager,
    _ergebnisfeld: Attribute | null
  ): Attribute {
    return this.execute(output, stack, global, lokal, helperStack, f)
  }
}

/**
 * Represents a function or method call used as an expression.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2414|Original Javascript source code}
 */
class CallExpression extends parseExpression {
  /**
   * Name of the function or method to call.
   */
  declare methodName: string

  /**
   * Argument expressions passed to the call.
   */
  declare parameter: parseExpression[]

  /**
   * Creates an expression node for a call and its argument expressions.
   *
   * @param sourcePosition - One-based source file position.
   * @param methodName - Method or procedure name.
   * @param parameter - List of call parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2415|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    methodName: string,
    parameter: parseExpression[]
  ) {
    super(sourcePosition)
    this.methodName = methodName
    this.parameter = parameter
  }

  /**
   * Generates code for the call and leaves its result in the accumulator.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The loaded attribute produced by code generation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2421|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): LoadedAttribute {
    return this.execute2(output, stack, global, lokal, helperStack, f, null)
  }

  /**
   * Generates a call, optionally writing an array result to a supplied target.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   * @param ergebnisfeld - Value supplied as ergebnisfeld.
   *
   * @returns The loaded attribute produced by code generation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2425|Original Javascript source code}
   */
  execute2(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager,
    ergebnisfeld:
      | LoadedAttribute
      | ConstantAttribute
      | VariableAttribute
      | StackAttribute
      | null
  ): LoadedAttribute {
    let method = null
    if (!global.has(this.methodName)) {
      f.addError(
        'Unbekannter Bezeichner ' + this.methodName,
        this.sourcePosition
      )
    } else {
      const kandidat = global.get(this.methodName)
      if (kandidat instanceof MethodIdentifier) {
        method = kandidat
      } else {
        f.addError('Methodenbezeichner erwartet', this.sourcePosition)
      }
    }
    if (method != null) {
      let resultType = method.getType()
      let formalParameter = method.getParameterList()
      if (formalParameter.length != this.parameter.length) {
        f.addError(
          'Anzahl formaler und aktueller Parameter unterschiedlich',
          this.sourcePosition
        )
      }
      if (resultType.getType() == Type.void) {
        f.addError('Methode muss Ergebnis haben', this.sourcePosition)
        resultType = new IntegerType()
      }
      const startOffset = stack.getOffset()
      for (let nummer = 0; nummer < this.parameter.length; nummer += 1) {
        if (nummer >= formalParameter.length) {
          this.parameter[nummer].execute(
            output,
            stack,
            global,
            lokal,
            helperStack,
            f
          ) // Ausdrücke nur abarbeiten
        } else {
          if (
            formalParameter[nummer].getType().getType() == Type.array &&
            this.parameter[nummer] instanceof CallExpression
          ) {
            //Platz schaffen und  Zieladresse übergeben
            const length = formalParameter[nummer]
              .getType()
              .getMemoryRequirement()
            output.addInstruction('RSV', '$' + length)
            stack.decrementBy(length)
            const result = new StackAttribute(
              output,
              formalParameter[nummer].getType(),
              stack,
              stack.getOffset(),
              false
            )
            this.parameter[nummer].execute2(
              output,
              stack,
              global,
              lokal,
              helperStack,
              f,
              result
            )
          } else {
            let value = this.parameter[nummer].execute(
              output,
              stack,
              global,
              lokal,
              helperStack,
              f
            )
            if (
              !value.getType().isTypeEqual(formalParameter[nummer].getType())
            ) {
              f.addError(
                'Typ des formalen und aktuellen Parameters ' +
                  (nummer + 1) +
                  ' unterschiedlich',
                this.sourcePosition
              )
            }
            if (value.getType() instanceof ArrayType) {
              const length = value.getType().getMemoryRequirement()
              output.addInstruction('RSV', '$' + length)
              output.addInstruction('LOAD', '$0(SP)')
              output.addInstruction('PUSH', '')
              stack.decrementBy(length + 1)
              value.loadAddress(false)
              output.addInstruction('PUSH', '')
              stack.decrement()
              for (let i = 0; i < length; i += 1) {
                output.addInstruction('LOAD', '@0(SP)')
                output.addInstruction('STORE', '@1(SP)')
                output.addInstruction('LOAD', '0(SP)')
                output.addInstruction('ADDI', '1')
                output.addInstruction('STORE', '0(SP)')
                output.addInstruction('LOAD', '1(SP)')
                output.addInstruction('ADDI', '1')
                output.addInstruction('STORE', '1(SP)')
              }
              output.addInstruction('REL', '$2')
              stack.incrementBy(2)
            } else {
              value.load()
              output.addInstruction('PUSH', '')
              stack.decrement()
            }
          }
        }
      }
      if (resultType.getType() == Type.array) {
        if (ergebnisfeld == null) {
          f.addError(
            'Interner Fehler: Ergebnisadresse fehlt',
            this.sourcePosition
          )
          output.addInstruction('LOADI', '0')
        } else {
          if (!ergebnisfeld.getType().isTypeEqual(method.getType())) {
            f.addError(
              'Typ von Methodenergebnis und Ziel stimmen nicht überein.',
              this.sourcePosition
            )
          }
          ergebnisfeld.loadAddress(false)
        }
        output.addInstruction('PUSH', '')
        stack.decrement()
      }
      const diff = startOffset - stack.getOffset()
      output.addInstruction('JSR', this.methodName)
      if (diff > 0) {
        output.addInstruction('REL', '$' + diff)
        stack.incrementBy(diff)
      }
      return new LoadedAttribute(output, method.getType())
    } else {
      return new LoadedAttribute(output, new IntegerType())
    }
  }
}

/**
 * Represents a variable or array-element reference in an expression.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2568|Original Javascript source code}
 */
class IdentifierExpression extends parseExpression {
  /**
   * Source name of the referenced identifier.
   */
  declare identifiers: string

  /**
   * Optional expression selecting an array element.
   */
  declare index: parseExpression | null

  /**
   * Whether this reference is the target of an assignment.
   */
  declare isTarget: boolean

  /**
   * Creates a variable reference, optionally with an array index.
   *
   * @param sourcePosition - One-based source file position.
   * @param identifiers - Identifier to use.
   * @param index - Value supplied as index.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2569|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    identifiers: string,
    index: parseExpression | null
  ) {
    super(sourcePosition)
    this.identifiers = identifiers
    this.index = index
    this.isTarget = false
  }

  /**
   * Marks this reference as an assignment target.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2576|Original Javascript source code}
   */
  setTarget(): void {
    this.isTarget = true
  }

  /**
   * Reports whether this reference selects an array element.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L23|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2580|Original Javascript source code}
   */
  hasIndex(): boolean {
    return this.index != null
  }

  /**
   * Resolves a name in loop temporaries, local declarations, and globals.
   *
   * @param name - Value supplied as name.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   *
   * @returns The requested value, or `undefined` if it could not be found.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L27|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2584|Original Javascript source code}
   */
  findIdentifier(
    name: string,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[]
  ): Identifier | null | undefined {
    for (let i = 0; i < helperStack.length; i += 1) {
      if (name == helperStack[i].getName()) {
        return helperStack[i]
      }
    }
    if (lokal.has(name)) {
      return lokal.get(name)
    }
    if (global.has(name)) {
      return global.get(name)
    }
    return null
  }

  /**
   * Resolves the identifier and generates code for its value or address.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated AttributGeladen | AttributKonstante |
   *   AttributVariable | AttributStack result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L42|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2599|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): LoadedAttribute | ConstantAttribute | VariableAttribute | StackAttribute {
    let result
    let type =
      this.index != null
        ? new ArrayType(10, new IntegerType())
        : new IntegerType()
    let identifier = this.findIdentifier(
      this.identifiers,
      global,
      lokal,
      helperStack
    )
    if (identifier == null) {
      f.addError(
        'Unbekannter Bezeichner ' + this.identifiers,
        this.sourcePosition
      )
    } else {
      if (
        identifier.getKind() == IdentifierKind.variable ||
        identifier.getKind() == IdentifierKind.constant
      ) {
        type = identifier.getType()
        if (identifier.getKind() == IdentifierKind.constant && this.isTarget) {
          f.addError(
            'Variable erwartet: ' + this.identifiers,
            this.sourcePosition
          )
        }
      } else {
        f.addError(
          'Variablenbezeichner oder Konstantenbezeichner erwartet: ' +
            this.identifiers,
          this.sourcePosition
        )
      }
    }
    if (identifier == null) {
      result = new VariableAttribute(output, type, this.identifiers)
    } else {
      if (identifier instanceof ConstantIdentifier) {
        result = new ConstantAttribute(output, type, identifier.getValue())
      } else if (identifier instanceof FrameIdentifier) {
        result = new StackAttribute(
          output,
          type,
          stack,
          identifier.getOffset(),
          false
        )
      } else {
        result = new VariableAttribute(output, type, identifier.getName())
      }
    }
    if (this.index != null) {
      if (type instanceof ArrayType) {
        type = type.getElementType()
      } else {
        type = new IntegerType()
        f.addError('Feldbezeichner erwartet', this.sourcePosition)
      }
      const indexAusdruck = this.index.execute(
        output,
        stack,
        global,
        lokal,
        helperStack,
        f
      )
      indexAusdruck.load()
      result.loadAddress(true)
      output.addInstruction('PUSH', '')
      if (this.isTarget) {
        stack.decrement()
        result = new StackAttribute(
          output,
          type,
          stack,
          stack.getOffset(),
          true
        )
      } else {
        output.addInstruction('LOAD', '@0(SP)')
        output.addInstruction('REL', '$1')
        result = new LoadedAttribute(output, type)
      }
    }
    return result
  }
}

/**
 * Represents a binary operation between two expressions.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BinaerAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2685|Original Javascript source code}
 */
class BinaryExpression extends parseExpression {
  /**
   * Scanner token identifying the binary operator.
   */
  declare operator: number

  /**
   * Expression on the left-hand side of the operator.
   */
  declare linkerOperand: parseExpression

  /**
   * Expression on the right-hand side of the operator.
   */
  declare rechterOperand: parseExpression

  /**
   * Creates a binary expression from its operator and two operands.
   *
   * @param sourcePosition - One-based source file position.
   * @param operator - Value supplied as operator.
   * @param linkerOperand - Value supplied as linkerOperand.
   * @param rechterOperand - Value supplied as rechterOperand.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BinaerAusdruck.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2686|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    operator: number,
    linkerOperand: parseExpression,
    rechterOperand: parseExpression
  ) {
    super(sourcePosition)
    this.operator = operator
    this.linkerOperand = linkerOperand
    this.rechterOperand = rechterOperand
  }

  /**
   * Generates arithmetic, comparison, or short-circuit boolean code.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated AttributGeladen | AttributBedingung result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BinaerAusdruck.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2693|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): LoadedAttribute | ConditionAttribute {
    let operatorInstruction
    switch (this.operator) {
      case ScannerToken.plus:
        operatorInstruction = 'ADD'
        break
      case ScannerToken.minus:
        operatorInstruction = 'SUB'
        break
      case ScannerToken.multiply:
        operatorInstruction = 'MUL'
        break
      case ScannerToken.divide:
        operatorInstruction = 'DIV'
        break
      case ScannerToken.remainder:
        operatorInstruction = 'MOD'
        break
      case ScannerToken.equal:
        operatorInstruction = 'JMPZ'
        break
      case ScannerToken.notEqual:
        operatorInstruction = 'JMPNZ'
        break
      case ScannerToken.lessThan:
        operatorInstruction = 'JMPN'
        break
      case ScannerToken.lessThanOrEqual:
        operatorInstruction = 'JMPNP'
        break
      case ScannerToken.greaterThan:
        operatorInstruction = 'JMPP'
        break
      case ScannerToken.greaterThanOrEqual:
        operatorInstruction = 'JMPNN'
        break
      default:
        operatorInstruction = '' //Für 'und' und 'oder'
        break
    }
    let result = null
    let left = null
    let right = null
    if (
      this.operator >= ScannerToken.plus &&
      this.operator <= ScannerToken.remainder
    ) {
      if (
        this.rechterOperand instanceof ConstantExpression ||
        (this.rechterOperand instanceof IdentifierExpression &&
          !this.rechterOperand.hasIndex())
      ) {
        // auf den Rechten Operanden kann direkt zugegriffen werden
        left = this.linkerOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        left.load()
        right = this.rechterOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        right.applyOperation(operatorInstruction)
      } else {
        right = this.rechterOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        right.load()
        output.addInstruction('PUSH', '')
        stack.decrement()
        left = this.linkerOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        left.load()
        output.addInstruction(operatorInstruction, '0(SP)')
        output.addInstruction('REL', '$1')
        stack.increment()
      }
      result = new LoadedAttribute(output, new IntegerType())
      if (
        left.getType().getType() != Type.integer ||
        right.getType().getType() != Type.integer
      ) {
        f.addError(
          "'+', '-', '*', '/' und '%' nur für ganze Zahlen möglich",
          this.sourcePosition
        )
      }
    } else if (
      this.operator >= ScannerToken.equal &&
      this.operator <= ScannerToken.greaterThanOrEqual
    ) {
      if (
        this.rechterOperand instanceof ConstantExpression ||
        (this.rechterOperand instanceof IdentifierExpression &&
          !this.rechterOperand.hasIndex())
      ) {
        // auf den Rechten Operanden kann direkt zugegriffen werden
        left = this.linkerOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        left.load()
        right = this.rechterOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        right.applyOperation('CMP')
      } else {
        right = this.rechterOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        right.load()
        output.addInstruction('PUSH', '')
        stack.decrement()
        left = this.linkerOperand.execute(
          output,
          stack,
          global,
          lokal,
          helperStack,
          f
        )
        left.load()
        output.addInstruction('CMP', '0(SP)')
        output.addInstruction('REL', '$1')
        stack.increment()
      }
      if (
        left.getType().getType() != Type.integer &&
        left.getType().getType() != Type.boolean
      ) {
        f.addError(
          'Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt',
          this.sourcePosition
        )
      } else if (!left.getType().isTypeEqual(right.getType())) {
        f.addError('gleiche Typen erwartet', this.sourcePosition)
      }
      output.addInstruction(operatorInstruction, 'M$')
      result = new ConditionAttribute(output, output.getCodePosition())
    } else //'und' und 'oder'
    {
      left = this.linkerOperand.execute(
        output,
        stack,
        global,
        lokal,
        helperStack,
        f
      )
      if (left.getType().getType() != Type.boolean) {
        f.addError('Wahrheitswert erwartet', this.sourcePosition)
      }
      left = ConditionAttribute.createCondition(left, output)
      const otherList = left.fixAndGetJumpList(
        this.operator == ScannerToken.and
      ) //linker Operand wahr für 'und' und falsch für 'oder'
      right = this.rechterOperand.execute(
        output,
        stack,
        global,
        lokal,
        helperStack,
        f
      )
      if (right.getType().getType() != Type.boolean) {
        f.addError('Wahrheitswert erwartet', this.sourcePosition)
      }
      result = ConditionAttribute.createCondition(right, output)
      result.appendJumps(this.operator != ScannerToken.and, otherList) //Liste für falsch / wahr an rechten Operanden anfügen
    }
    return result
  }
}

/**
 * Represents an integer literal in the extended language.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2900|Original Javascript source code}
 */
class ConstantExpression extends parseExpression {
  /**
   * Integer value represented by this literal.
   */
  declare number: number

  /**
   * Creates a literal expression with its source position and value.
   *
   * @param sourcePosition - One-based source file position.
   * @param number - Value supplied as zahl.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2901|Original Javascript source code}
   */
  constructor(sourcePosition: number, number: number) {
    super(sourcePosition)
    this.number = number
  }

  /**
   * Returns the literal's integer value.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2906|Original Javascript source code}
   */
  getNumber(): number {
    return this.number
  }

  /**
   * Loads the literal value into the accumulator.
   *
   * @param output - Code output accumulator.
   * @param _stack - Value supplied as stack.
   * @param _global - Value supplied as global.
   * @param _lokal - Value supplied as lokal.
   * @param _hilfsStack - Value supplied as hilfsStack.
   * @param _f - Value supplied as f.
   *
   * @returns The constant attribute produced by code generation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2910|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    _stack: StackManager,
    _global: Map<string, Identifier>,
    _lokal: Map<string, Identifier>,
    _hilfsStack: Identifier[],
    _f: ErrorManager
  ): ConstantAttribute {
    return new ConstantAttribute(output, new IntegerType(), this.number)
  }
}

/**
 * Represents a unary operation applied to one expression.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/UnaerAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2915|Original Javascript source code}
 */
class UnaryExpression extends parseExpression {
  /**
   * Scanner token identifying the unary operator.
   */
  declare operator: number

  /**
   * Expression to which the unary operator applies.
   */
  declare operand: parseExpression

  /**
   * Creates a unary expression from its operator and operand.
   *
   * @param sourcePosition - One-based source file position.
   * @param operator - Value supplied as operator.
   * @param operand - Value supplied as operand.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/UnaerAusdruck.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2916|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    operator: number,
    operand: parseExpression
  ) {
    super(sourcePosition)
    this.operator = operator
    this.operand = operand
  }

  /**
   * Generates code for a unary plus, minus, or logical negation.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/UnaerAusdruck.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2922|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): Attribute {
    let result = this.operand.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (this.operator == ScannerToken.not) {
      if (result.getType().getType() != Type.boolean) {
        f.addError('Wahrheitswert erwartet', this.sourcePosition)
      }
      if (result instanceof ConditionAttribute) {
        result.swapJumps()
      } else {
        result.load()
        output.addInstruction('ADDI', '1')
        output.addInstruction('MODI', '2')
        result = new LoadedAttribute(output, new BooleanType())
      }
    } else if (this.operator == ScannerToken.plus) {
      if (result.getType().getType() != Type.integer) {
        f.addError('Ganze Zahl erwartet', this.sourcePosition)
      }
    } else // monadisches minus
    {
      if (result.getType().getType() != Type.integer) {
        f.addError('Ganze Zahl erwartet', this.sourcePosition)
      }
      if (result instanceof LoadedAttribute) {
        output.addInstruction('PUSH', '')
        stack.decrement()
        output.addInstruction('LOADI', '0')
        result.applyOperation('SUB')
        stack.increment()
      } else {
        output.addInstruction('LOADI', '0')
        result.applyOperation('SUB')
      }
      result = new LoadedAttribute(output, result.getType())
    }
    return result
  }
}

/**
 * Base representation of a statement with its source position.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Anweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2968|Original Javascript source code}
 */
class Statement {
  /**
   * One-based source position at which this statement starts.
   */
  declare sourcePosition: number

  /**
   * One-based source line used in generated line comments.
   */
  declare lineNumber: number

  /**
   * Stores the source position and line associated with this statement.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Anweisung.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2969|Original Javascript source code}
   */
  constructor(sourcePosition: number, lineNumber: number) {
    this.sourcePosition = sourcePosition
    this.lineNumber = lineNumber
  }

  /**
   * Generates assembler for this statement node.
   *
   * @param output - Code output accumulator.
   * @param _stack - Value supplied as stack.
   * @param _global - Value supplied as global.
   * @param _lokal - Value supplied as lokal.
   * @param _hilfsStack - Value supplied as hilfsStack.
   * @param _f - Value supplied as f.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Anweisung.java#L16-L25|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2974-L2976|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    _stack: StackManager,
    _global: Map<string, Identifier>,
    _lokal: Map<string, Identifier>,
    _hilfsStack: Identifier[],
    _f: ErrorManager
  ): void {
    output.addLabel('#Zeile ' + this.lineNumber)
  }
}

/**
 * Represents a conditional statement with alternative branches.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BedingteAnweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2979|Original Javascript source code}
 */
class ConditionalStatement extends Statement {
  /**
   * Boolean expression of the initial `falls` branch.
   */
  declare ifCondition: parseExpression

  /**
   * Statements executed by the initial `falls` branch.
   */
  declare ifInstructions: Statement[]

  /**
   * Boolean expressions for each `sonstfalls` branch.
   */
  declare elseIfConditions: parseExpression[]

  /**
   * Statement lists associated with each `sonstfalls` branch.
   */
  declare elseIfInstructions: Statement[][]

  /**
   * Statements executed by the optional `sonst` branch.
   */
  declare elseInstructions: Statement[]

  /**
   * Stores the condition and statement lists for all conditional branches.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param ifCondition - Value supplied as bedingungFalls.
   * @param ifInstructions - Value supplied as anweisungenFalls.
   * @param elseIfConditions - Value supplied as bedingungenSonstFalls.
   * @param elseIfInstructions - Value supplied as anweisungenSonstFalls.
   * @param elseInstructions - Value supplied as anweisungenSonst.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BedingteAnweisung.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2980|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    ifCondition: parseExpression,
    ifInstructions: Statement[],
    elseIfConditions: parseExpression[],
    elseIfInstructions: Statement[][],
    elseInstructions: Statement[]
  ) {
    super(sourcePosition, lineNumber)
    this.ifCondition = ifCondition
    this.ifInstructions = ifInstructions
    this.elseIfConditions = elseIfConditions
    this.elseIfInstructions = elseIfInstructions
    this.elseInstructions = elseInstructions
  }

  /**
   * Generates branch code for the if, else-if, and optional else bodies.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BedingteAnweisung.java#L26|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2997|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    const endLabel = output.getLabelNumber()
    let comparison = this.ifCondition.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (comparison.getType().getType() != Type.boolean) {
      f.addError('Wahrheitswert erwartet', this.sourcePosition)
    }
    let condition = ConditionAttribute.createCondition(comparison, output)
    let next = condition.fixAndGetJumpList(true)
    for (const a of this.ifInstructions) {
      a.execute(output, stack, global, lokal, helperStack, f)
    }
    if (
      this.elseIfInstructions.length > 0 ||
      this.elseInstructions.length > 0
    ) {
      output.addInstruction('JMP', 'M$' + endLabel) //Hinter den Rest des Statements springen
    }
    for (let i = 0; i < this.elseIfConditions.length; i += 1) {
      condition.fixJumps(next)
      const comparison = this.elseIfConditions[i].execute(
        output,
        stack,
        global,
        lokal,
        helperStack,
        f
      )
      if (comparison.getType().getType() != Type.boolean) {
        f.addError(
          'Wahrheitswert erwartet',
          this.elseIfConditions[i].sourcePosition
        )
      }
      condition = ConditionAttribute.createCondition(comparison, output)
      next = condition.fixAndGetJumpList(true)
      for (const a of this.elseIfInstructions[i]) {
        a.execute(output, stack, global, lokal, helperStack, f)
      }
      if (
        i < this.elseIfConditions.length - 1 ||
        this.elseInstructions.length > 0
      ) {
        output.addInstruction('JMP', 'M$' + endLabel) //Hinter den Rest des Statements springen
      }
    }
    condition.fixJumps(next)
    if (this.elseInstructions.length > 0) {
      for (const a of this.elseInstructions) {
        a.execute(output, stack, global, lokal, helperStack, f)
      }
    }
    output.addLabel('M$' + endLabel)
  }
}

/**
 * Represents a multi-branch selection statement.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/MehrfachAuswahl.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3060|Original Javascript source code}
 */
class MultipleChoiceStatement extends Statement {
  /**
   * Integer expression whose value selects a case.
   */
  declare selector: parseExpression

  /**
   * Integer values grouped for each case branch.
   */
  declare label: number[][]

  /**
   * Statement lists associated with each group of case values.
   */
  declare instructions: Statement[][]

  /**
   * Statements executed when no case label matches.
   */
  declare elseInstructions: Statement[]

  /**
   * Stores the selector, case labels, and statement lists for a selection.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param selector - Value supplied as selektor.
   * @param label - Value supplied as label.
   * @param instructions - Value supplied as anweisungen.
   * @param elseInstructions - Value supplied as anweisungenSonst.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/MehrfachAuswahl.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3061|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    selector: parseExpression,
    label: number[][],
    instructions: Statement[][],
    elseInstructions: Statement[]
  ) {
    super(sourcePosition, lineNumber)
    this.selector = selector
    this.label = label
    this.instructions = instructions
    this.elseInstructions = elseInstructions
  }

  /**
   * Generates comparisons and branches for each selection case.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/MehrfachAuswahl.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3076|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    let minimumLabel = Number.MAX_SAFE_INTEGER
    let maximumLabel = Number.MIN_SAFE_INTEGER
    const endLabel = output.getLabelNumber()
    const elseLabel = output.getLabelNumber()
    const tableLabel = output.getLabelNumber()
    let table = new Map()
    let minimumLabelIndex
    let maximumLabelIndex

    const selector = this.selector.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (selector.getType().getType() != Type.integer) {
      f.addError('ganze Zahl erwartet', this.sourcePosition)
    }
    selector.load()
    output.addInstruction('PUSH', '') //Platz für Sprungadresse reservieren
    stack.decrement()
    output.addInstruction('CMPI', '0') //Hier wird maxLabel ergänzt
    maximumLabelIndex = output.getCodePosition()
    output.addInstruction('JMPP', 'M$' + elseLabel) //Wert größer als der größte Auswahlwert
    output.addInstruction('SUBI', '0') //Hier wird minLabel ergänzt
    minimumLabelIndex = output.getCodePosition()
    output.addInstruction('JMPN', 'M$' + elseLabel) //Wert kleiner als der kleinste Auswahlwert
    output.addInstruction('ADDI', 'M$' + tableLabel) //Adresse des Sprungziels
    output.addInstruction('STORE', '0(SP)') //Tabellenadresse ablegen
    output.addInstruction('LOAD', '@0(SP)') //Zieladresse laden
    output.addInstruction('STORE', '0(SP)') //Adresse ablegen
    output.addInstruction('JMP', '@0(SP)') //Zum selektierten Fall springen
    for (let i = 0; i < this.label.length; i += 1) {
      let caseLabel = 'M$' + output.getLabelNumber()
      for (const number of this.label[i]) {
        table.set(number, caseLabel)
        if (number < minimumLabel) {
          minimumLabel = number
        }
        if (number > maximumLabel) {
          maximumLabel = number
        }
      }
      output.addLabel(caseLabel)
      for (const a of this.instructions[i]) {
        a.execute(output, stack, global, lokal, helperStack, f)
      }
      output.addInstruction('JMP', 'M$' + endLabel)
    }
    output.addLabel('M$' + elseLabel)
    for (const a of this.elseInstructions) {
      a.execute(output, stack, global, lokal, helperStack, f)
    }
    output.addInstruction('JMP', 'M$' + endLabel)
    output.setAddressPart(maximumLabelIndex, '' + maximumLabel)
    output.setAddressPart(minimumLabelIndex, '' + minimumLabel)

    /* Tabelle aufbauen */
    output.addLabel('M$' + tableLabel)
    if (minimumLabel <= maximumLabel) // Es gibt mindestens 1 fall-Statement
    {
      for (let i = minimumLabel; i <= maximumLabel; i += 1) {
        if (table.has(i)) {
          output.addInstruction('WORD', table.get(i))
        } else {
          output.addInstruction('WORD', 'M$' + elseLabel)
        }
      }
    } else // Es gibt nur sonst
    {
      output.addInstruction('WORD', 'M$' + elseLabel)
    }
    output.addLabel('M$' + endLabel)
    output.addInstruction('REL', '$1')
    stack.increment()
  }
}

/**
 * Represents a procedure call used as a statement.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ProzedurAufruf.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3158|Original Javascript source code}
 */
class ProcedureCall extends Statement {
  /**
   * Name of the procedure to invoke.
   */
  declare methodName: string

  /**
   * Argument expressions passed to the procedure.
   */
  declare parameter: parseExpression[]

  /**
   * Creates a procedure-call statement with its argument expressions.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param methodName - Method or procedure name.
   * @param parameter - List of call parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ProzedurAufruf.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3159|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    methodName: string,
    parameter: parseExpression[]
  ) {
    super(sourcePosition, lineNumber)
    this.methodName = methodName
    this.parameter = parameter
  }

  /**
   * Generates a method call whose result is not used as an expression.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ProzedurAufruf.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3165|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    let method = null
    if (!global.has(this.methodName)) {
      f.addError(
        'Unbekannter Bezeichner ' + this.methodName,
        this.sourcePosition
      )
    } else {
      const kandidat = global.get(this.methodName)
      if (kandidat instanceof MethodIdentifier) {
        method = kandidat
      } else {
        f.addError('Methodenbezeichner erwartet', this.sourcePosition)
      }
    }
    if (method != null) {
      const formalParameter = method.getParameterList()
      if (formalParameter.length != this.parameter.length) {
        f.addError(
          'Anzahl formaler und aktueller Parameter unterschiedlich',
          this.sourcePosition
        )
      }
      if (method.getType().getType() != Type.void) {
        f.addError('Methode ohne Ergebnis erwartet', this.sourcePosition)
      }
      const startOffset = stack.getOffset()
      for (let nummer = 0; nummer < this.parameter.length; nummer += 1) {
        if (nummer >= formalParameter.length) {
          this.parameter[nummer].execute(
            output,
            stack,
            global,
            lokal,
            helperStack,
            f
          ) // Ausdrücke nur abarbeiten
        } else {
          if (
            formalParameter[nummer].getType().getType() == Type.array &&
            this.parameter[nummer] instanceof CallExpression
          ) {
            //Platz schaffen und  Zieladresse übergeben
            const length = formalParameter[nummer]
              .getType()
              .getMemoryRequirement()
            output.addInstruction('RSV', '$' + length)
            stack.decrementBy(length)
            const result = new StackAttribute(
              output,
              formalParameter[nummer].getType(),
              stack,
              stack.getOffset(),
              false
            )
            this.parameter[nummer].execute2(
              output,
              stack,
              global,
              lokal,
              helperStack,
              f,
              result
            )
          } else {
            let value = this.parameter[nummer].execute(
              output,
              stack,
              global,
              lokal,
              helperStack,
              f
            )
            if (
              !value.getType().isTypeEqual(formalParameter[nummer].getType())
            ) {
              f.addError(
                'Typ des formalen und aktuellen Parameters ' +
                  (nummer + 1) +
                  ' unterschiedlich',
                this.sourcePosition
              )
            }
            if (value.getType().getType() == Type.array) {
              const length = value.getType().getMemoryRequirement()
              output.addInstruction('RSV', '$' + length)
              output.addInstruction('LOAD', '$0(SP)')
              output.addInstruction('PUSH', '')
              stack.decrementBy(length + 1)
              value.loadAddress(false)
              output.addInstruction('PUSH', '')
              stack.decrement()
              for (let i = 0; i < length; i += 1) {
                output.addInstruction('LOAD', '@0(SP)')
                output.addInstruction('STORE', '@1(SP)')
                output.addInstruction('LOAD', '0(SP)')
                output.addInstruction('ADDI', '1')
                output.addInstruction('STORE', '0(SP)')
                output.addInstruction('LOAD', '1(SP)')
                output.addInstruction('ADDI', '1')
                output.addInstruction('STORE', '1(SP)')
              }
              output.addInstruction('REL', '$2')
              stack.incrementBy(2)
            } else {
              value.load()
              output.addInstruction('PUSH', '')
              stack.decrement()
            }
          }
        }
      }
      const diff = startOffset - stack.getOffset()
      output.addInstruction('JSR', this.methodName)
      if (diff > 0) {
        output.addInstruction('REL', '$' + diff)
        stack.incrementBy(diff)
      }
    }
  }
}

let returnStatementExitLabel = -1
let returnStatementResultType: TypeDescription | null = null

/**
 * Represents a return statement, optionally carrying a result value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/RueckkehrAnweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3287|Original Javascript source code}
 */
class ReturnStatement extends Statement {
  /**
   * Optional expression whose value is returned to the caller.
   */
  declare value: parseExpression | null

  /**
   * Creates a return statement with an optional result expression.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param value - Value supplied as wert.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/RueckkehrAnweisung.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3288|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    value: parseExpression | null
  ) {
    super(sourcePosition, lineNumber)
    this.value = value
  }

  /**
   * Generates the return value handling and method return instruction.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/RueckkehrAnweisung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3293|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    if (this.value == null) {
      if (returnStatementResultType?.getType() != Type.void) {
        f.addError('Ergebniswert erwartet', this.sourcePosition)
      }
      return
    }
    const value = this.value.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    const calculationType = value.getType()
    if (
      returnStatementResultType &&
      !calculationType.isTypeEqual(returnStatementResultType)
    ) {
      f.addError(
        'Ausdruck hat nicht den erwarteten Rückgabetyp',
        this.sourcePosition
      )
    }
    if (
      calculationType instanceof ArrayType &&
      returnStatementResultType instanceof ArrayType
    ) {
      const resultType = returnStatementResultType
      const valueType = calculationType
      if (
        resultType.getElementType().isTypeEqual(valueType.getElementType()) &&
        resultType.getMemoryRequirement() == valueType.getMemoryRequirement()
      ) {
        value.loadAddress(false)
        output.addInstruction('PUSH', '')
        stack.decrement()
        output.addInstruction('LOAD', '$' + (1 - stack.getOffset()) + '(SP)')
        output.addInstruction('PUSH', '')
        stack.decrement()
        output.addInstruction('LOAD', '@1(SP)')
        output.addInstruction('STORE', '@0(SP))')
        for (let i = 2; i <= resultType.getMemoryRequirement(); i += 1) {
          output.addInstruction('LOAD', '1(SP)')
          output.addInstruction('ADDI', '1')
          output.addInstruction('STORE', '1(SP)')
          output.addInstruction('LOAD', '0(SP)')
          output.addInstruction('ADDI', '1')
          output.addInstruction('STORE', '0(SP)')
          output.addInstruction('LOAD', '@1(SP)')
          output.addInstruction('STORE', '@0(SP)')
        }
        output.addInstruction('REL', '$2')
        stack.incrementBy(2)
      }
    } else {
      value.load()
    }
    output.addInstruction('JMP', 'M$' + returnStatementExitLabel)
  }
}

/**
 * Represents an iteration over every element in an array.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungAlle.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3354|Original Javascript source code}
 */
class ForAllStatement extends Statement {
  /**
   * Name assigned to the current array element during the loop.
   */
  declare valuesName: string

  /**
   * Expression that evaluates to the array being iterated.
   */
  declare werte: parseExpression

  /**
   * Statements executed once for every array element.
   */
  declare instructions: Statement[]

  /**
   * Creates a loop that iterates over a named array.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param valuesName - Value supplied as werteName.
   * @param werte - Value supplied as werte.
   * @param instructions - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungAlle.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3355|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    valuesName: string,
    werte: parseExpression,
    instructions: Statement[]
  ) {
    super(sourcePosition, lineNumber)
    this.valuesName = valuesName
    this.werte = werte
    this.instructions = instructions
  }

  /**
   * Generates a loop over each element in the selected array.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungAlle.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3362|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    const startLabel = output.getLabelNumber()
    const endLabel = output.getLabelNumber()
    const singleValue = new StackAttribute(
      output,
      new IntegerType(),
      stack,
      helperStack.length - stack.getLocalStorage(),
      false
    )
    const allValues = this.werte.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    let type
    if (allValues.getType().getType() == Type.array) {
      type = allValues.getType()
    } else {
      f.addError('Feld erwartet', this.sourcePosition)
      type = new ArrayType(10, new IntegerType())
    }
    output.addInstruction('LOADI', '0')
    output.addInstruction('PUSH', '')
    stack.decrement()
    output.addLabel('M$' + startLabel)
    output.addInstruction('LOAD', '0(SP)')
    output.addInstruction('CMPI', '' + (type.getMemoryRequirement() - 1))
    output.addInstruction('JMPP', 'M$' + endLabel)
    allValues.loadAddress(true)
    output.addInstruction('PUSH', '')
    stack.decrement()
    output.addInstruction('LOAD', '@0(SP)')
    singleValue.applyOperation('STORE')
    output.addInstruction('REL', '$1')
    stack.increment()

    const singleValueIdentifier = new FrameIdentifier(
      this.valuesName,
      IdentifierKind.constant,
      new IntegerType(),
      helperStack.length - stack.getLocalStorage()
    )
    helperStack.push(singleValueIdentifier)
    for (const a of this.instructions) {
      a.execute(output, stack, global, lokal, helperStack, f)
    }
    output.addInstruction('LOAD', '0(SP)')
    output.addInstruction('ADDI', '1')
    output.addInstruction('JMPV', 'M$' + endLabel)
    output.addInstruction('STORE', '0(SP)')
    output.addInstruction('JMP', 'M$' + startLabel)
    output.addLabel('M$' + endLabel)
    output.addInstruction('REL', '$1') //Zähler wieder frei geben
    stack.increment()
    helperStack.pop()
  }
}

/**
 * Represents a loop that checks its condition before each iteration.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEingang.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3425|Original Javascript source code}
 */
class WhileStatement extends Statement {
  /**
   * Boolean expression checked before every loop iteration.
   */
  declare condition: parseExpression

  /**
   * Statements executed while the condition remains true.
   */
  declare instructions: Statement[]

  /**
   * Creates a condition-first loop with its body.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param condition - Value supplied as bedingung.
   * @param instructions - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEingang.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3426|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    condition: parseExpression,
    instructions: Statement[]
  ) {
    super(sourcePosition, lineNumber)
    this.condition = condition
    this.instructions = instructions
  }

  /**
   * Generates a loop that checks its condition before executing the body.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEingang.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3432|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    const startLabel = output.getLabelNumber()
    output.addLabel('M$' + startLabel)
    const comparison = this.condition.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (comparison.getType().getType() != Type.boolean) {
      f.addError('Wahrheitswert erwartet', this.sourcePosition)
    }
    const condition = ConditionAttribute.createCondition(comparison, output)
    const exit = condition.fixAndGetJumpList(true)
    for (const a of this.instructions) {
      a.execute(output, stack, global, lokal, helperStack, f)
    }
    output.addInstruction('JMP', 'M$' + startLabel)
    condition.fixJumps(exit)
  }
}

/**
 * Represents a loop that checks its condition after each iteration.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEnde.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3457|Original Javascript source code}
 */
class UntilStatement extends Statement {
  /**
   * Boolean expression checked after every loop iteration.
   */
  declare condition: parseExpression

  /**
   * Statements executed before the condition is checked.
   */
  declare instructions: Statement[]

  /**
   * Creates a condition-last loop with its body.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param condition - Value supplied as bedingung.
   * @param instructions - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEnde.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3458|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    condition: parseExpression,
    instructions: Statement[]
  ) {
    super(sourcePosition, lineNumber)
    this.condition = condition
    this.instructions = instructions
  }

  /**
   * Generates a loop that checks its condition after executing the body.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEnde.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3464|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    const startLabel = output.getLabelNumber()
    output.addLabel('M$' + startLabel)
    for (const a of this.instructions) {
      a.execute(output, stack, global, lokal, helperStack, f)
    }
    const comparison = this.condition.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (comparison.getType().getType() != Type.boolean) {
      f.addError('Wahrheitswert erwartet', this.condition.getSourcePosition())
    }
    const condition = ConditionAttribute.createCondition(comparison, output)
    const next = condition.fixAndGetJumpList(true)
    condition.fixJumpsToLabel(next, startLabel)
  }
}

/**
 * Represents a counted loop with an initialization, bound, and step.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungZaehler.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3491|Original Javascript source code}
 */
class CountStatement extends Statement {
  /**
   * Name of the loop variable used in the generated frame.
   */
  declare counterName: string

  /**
   * Expression defining the counter's initial value.
   */
  declare startValue: parseExpression

  /**
   * Expression defining the counter's final bound.
   */
  declare endValue: parseExpression

  /**
   * Increment applied to the counter after each iteration.
   */
  declare schrittweite: number

  /**
   * Statements executed for each counter value.
   */
  declare instructions: Statement[]

  /**
   * Creates a counted loop with bounds, step, and body.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param counterName - Value supplied as zählerName.
   * @param startValue - Value supplied as startWert.
   * @param endValue - Value supplied as endWert.
   * @param schrittweite - Value supplied as schrittweite.
   * @param instructions - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungZaehler.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3492|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    counterName: string,
    startValue: parseExpression,
    endValue: parseExpression,
    schrittweite: number,
    instructions: Statement[]
  ) {
    super(sourcePosition, lineNumber)
    this.counterName = counterName
    this.startValue = startValue
    this.endValue = endValue
    this.schrittweite = schrittweite
    this.instructions = instructions
  }

  /**
   * Generates initialization, bounds checks, and updates for a counted loop.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungZaehler.java#L24|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3509|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    const startLabel = output.getLabelNumber()
    const endLabel = output.getLabelNumber()
    const counter = new StackAttribute(
      output,
      new IntegerType(),
      stack,
      helperStack.length - stack.getLocalStorage(),
      false
    )
    let value = this.startValue.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (value.getType().getType() != Type.integer) {
      f.addError('ganze Zahl erwartet', this.sourcePosition)
    }
    value.load()
    counter.applyOperation('STORE')
    value = this.endValue.execute(output, stack, global, lokal, helperStack, f)
    value.load()
    if (value.getType().getType() != Type.integer) {
      f.addError('ganze Zahl erwartet', this.sourcePosition)
    }
    output.addInstruction('PUSH', '')
    stack.decrement()

    output.addLabel('M$' + startLabel)
    counter.load()
    output.addInstruction('CMP', '0(SP)')
    if (this.schrittweite > 0) {
      output.addInstruction('JMPP', 'M$' + endLabel)
    } else {
      output.addInstruction('JMPN', 'M$' + endLabel)
    }
    const counterIdentifier = new FrameIdentifier(
      this.counterName,
      IdentifierKind.constant,
      new IntegerType(),
      helperStack.length - stack.getLocalStorage()
    )
    helperStack.push(counterIdentifier)

    for (const a of this.instructions) {
      a.execute(output, stack, global, lokal, helperStack, f)
    }
    counter.load()
    output.addInstruction('ADDI', '' + this.schrittweite)
    output.addInstruction('JMPV', 'M$' + endLabel)
    counter.applyOperation('STORE')
    output.addInstruction('JMP', 'M$' + startLabel)
    output.addLabel('M$' + endLabel)
    output.addInstruction('REL', '$1') //Endewert wieder frei geben
    stack.increment()
    helperStack.pop()
  }
}

/**
 * Represents an assignment to a variable or array element.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Zuweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3572|Original Javascript source code}
 */
class parseAssignment extends Statement {
  /**
   * Variable or array-element reference receiving the value.
   */
  declare ziel: IdentifierExpression

  /**
   * Expression whose value is assigned to the target.
   */
  declare right: parseExpression

  /**
   * Creates an assignment node from its target and value expressions.
   *
   * @param sourcePosition - One-based source file position.
   * @param lineNumber - Value supplied as zeilenNummer.
   * @param ziel - Value supplied as ziel.
   * @param right - Value supplied as rechts.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Zuweisung.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3573|Original Javascript source code}
   */
  constructor(
    sourcePosition: number,
    lineNumber: number,
    ziel: IdentifierExpression,
    right: parseExpression
  ) {
    super(sourcePosition, lineNumber)
    this.ziel = ziel
    this.right = right
  }

  /**
   * Generates code to store the right-hand expression in the assignment target.
   *
   * @param output - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param helperStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Zuweisung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3579|Original Javascript source code}
   */
  execute(
    output: CodeStorage,
    stack: StackManager,
    global: Map<string, Identifier>,
    lokal: Map<string, Identifier>,
    helperStack: Identifier[],
    f: ErrorManager
  ): void {
    super.execute(output, stack, global, lokal, helperStack, f)
    const result = this.ziel.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    if (
      result.getType().getType() == Type.array &&
      this.right instanceof CallExpression
    ) {
      //Nur Zieladresse übergeben und fertig
      this.right.execute2(output, stack, global, lokal, helperStack, f, result)
      return
    }
    const value = this.right.execute(
      output,
      stack,
      global,
      lokal,
      helperStack,
      f
    )
    const calculationType = value.getType()
    if (this.ziel.hasIndex()) {
      value.load()
      if (!calculationType.isTypeEqual(result.getType())) {
        f.addError('Elementtyp erwartet', this.sourcePosition)
      }
      result.applyOperation('STORE')
      if (result instanceof StackAttribute) //freigeben
      {
        output.addInstruction('REL', '$1')
        stack.increment()
      }
    } else {
      if (result.getType().getType() == Type.array) {
        const resultType = result.getType()
        if (calculationType.getType() != Type.array) {
          f.addError('Feld erwartet', this.sourcePosition)
        } else {
          const valueType = calculationType
          if (
            valueType.getMemoryRequirement() !=
            resultType.getMemoryRequirement()
          ) {
            f.addError(
              'Die Felder müssen gleiche Länge haben',
              this.sourcePosition
            )
          } else if (valueType.getType() != resultType.getType()) {
            f.addError(
              'Die Felder müssen gleichen Elementtyp haben',
              this.sourcePosition
            )
          }
        }
        if (resultType.getMemoryRequirement() == 1) {
          value.load()
          result.applyOperation('STORE')
        } else {
          value.loadAddress(false)
          output.addInstruction('PUSH', '')
          stack.decrement()
          result.loadAddress(false)
          output.addInstruction('PUSH', '')
          stack.decrement()
          output.addInstruction('LOAD', '@1(SP)')
          output.addInstruction('STORE', '@0(SP))')
          for (let i = 2; i <= resultType.getMemoryRequirement(); i += 1) {
            output.addInstruction('LOAD', '1(SP)')
            output.addInstruction('ADDI', '1')
            output.addInstruction('STORE', '1(SP)')
            output.addInstruction('LOAD', '0(SP)')
            output.addInstruction('ADDI', '1')
            output.addInstruction('STORE', '0(SP)')
            output.addInstruction('LOAD', '@1(SP)')
            output.addInstruction('STORE', '@0(SP)')
          }
          output.addInstruction('REL', '$2')
          stack.incrementBy(2)
        }
      } else {
        value.load()
        if (!result.getType().isTypeEqual(calculationType)) {
          f.addError('gleiche Typen erwartet', this.sourcePosition)
        }
        result.applyOperation('STORE')
      }
    }
  }
}

/**
 * Parses and compiles the extended pseudocode language in two passes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3672|Original Javascript source code}
 */
export class ExtendedPseudocodeParser extends PseudocodeParserBase {
  /**
   * Nesting depth of the construct currently being parsed.
   */
  declare currentDepth: number

  /**
   * Maximum depth reached by nested helper constructs.
   */
  declare maximumDepth: number

  /**
   * Maximum nesting depth reserved for the complete program.
   */
  declare maximumProgramDepth: number

  /**
   * Top-level statements compiled by the first pass.
   */
  declare mainInstructions: Statement[]

  /**
   * Creates a parser for the extended language and its compilation passes.
   *
   * @param text - Pseudocode source text.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3673|Original Javascript source code}
   */
  constructor(text: string, f: ErrorManager) {
    super(text, f, true)
    this.currentDepth = 0
    this.maximumDepth = 0
    this.maximumProgramDepth = 0
    this.mainInstructions = []
  }

  /**
   * Runs both compilation passes and returns the generated assembler.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3681|Original Javascript source code}
   */
  parse(): string {
    this.firstPass()
    if (!this.errorManager.hasErrors()) {
      this.secondPass()
    }
    this.emitVariables()
    return this.output.getAssembler()
  }

  /**
   * Parses declarations and builds the statements needed by the second pass.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3690|Original Javascript source code}
   */
  firstPass(): void {
    this.parseProgram()
  }

  /**
   * Parses the program header, declarations, and main statement block.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L33|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3694|Original Javascript source code}
   */
  parseProgram(): void {
    if (this.currentToken == ScannerToken.programToken) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken == ScannerToken.identifiers) {
        this.programName = this.scanner.getIdentifier()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Bezeichner erwartet',
          this.scanner.getPosition()
        )
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Neue Zeile erwartet',
          this.scanner.getPosition()
        )
      }
      while (
        this.currentToken == ScannerToken.variableToken ||
        this.currentToken == ScannerToken.methodToken ||
        this.currentToken == ScannerToken.line
      ) {
        if (this.currentToken == ScannerToken.variableToken) {
          let names = this.parseNameList(this.identifiers)
          if (this.currentToken == ScannerToken.colon) {
            this.currentToken = this.scanner.nextToken() //Skip ':'
            const type = this.parseType()
            for (let n of names) {
              this.identifiers.set(
                n,
                new Identifier(n, IdentifierKind.variable, type)
              )
            }
          } else {
            this.errorManager.addError(
              'Typenbezeichner erwartet',
              this.scanner.getPosition()
            )
            this.skipToLine()
          }
          this.currentToken = this.scanner.nextToken() //Skip '\n'
        } else if (this.currentToken == ScannerToken.methodToken) {
          const method = this.parseMethodDeclaration()
          this.identifiers.set(method.getName(), method)
        } else {
          this.currentToken = this.scanner.nextToken()
        }
      }
      if (this.currentToken != ScannerToken.endProgramToken) {
        this.currentDepth = 0
        this.maximumDepth = 0
        this.maximumProgramDepth = 0
        this.mainInstructions = this.parseBlock()
        this.maximumProgramDepth = this.maximumDepth
        if (this.currentToken != ScannerToken.endProgramToken) {
          this.errorManager.addError(
            "'endeprogramm' erwartet",
            this.scanner.getPosition()
          )
        }
        this.currentToken = this.scanner.nextToken()
      } else {
        this.currentToken = this.scanner.nextToken() //Skip 'endeprogramm'
        this.mainInstructions = []
      }
      while (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken()
      }
      if (this.currentToken != ScannerToken.eof) {
        this.errorManager.addError(
          'unzulässige Zeichen am Programmende',
          this.scanner.getPosition()
        )
      }
    } else {
      this.errorManager.addError(
        "'programm' erwartet",
        this.scanner.getPosition()
      )
    }
  }

  /**
   * Parses a comma-separated identifier list and checks for duplicate names.
   *
   * @param _lokaleBezeichner - Value supplied as lokaleBezeichner.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L101|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3779|Original Javascript source code}
   */
  parseNameList(_lokaleBezeichner: ReadonlyMap<string, Identifier>): string[] {
    let name
    let names = []

    this.currentToken = this.scanner.nextToken() //Skip var // attribut
    if (this.currentToken != ScannerToken.identifiers) {
      this.errorManager.addError(
        'Bezeichner erwartet',
        this.scanner.getPosition()
      )
      this.skipToLine()
      this.currentToken = this.scanner.nextToken() //Skip '\n'
    } else {
      do {
        name = this.scanner.getIdentifier()
        if (this.identifiers.has(name) || names.indexOf(name) != -1) {
          this.errorManager.addError(
            'Bezeichner schon vereinbart',
            this.scanner.getPosition()
          )
        } else {
          names.push(name)
        }
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == ScannerToken.comma) {
          this.currentToken = this.scanner.nextToken() //Skip ','
        }
      } while (this.currentToken == ScannerToken.identifiers)
    }
    return names
  }

  /**
   * Parses a scalar or fixed-size array type declaration.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L127|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3811|Original Javascript source code}
   */
  parseType(): TypeDescription {
    let name
    let type = new IntegerType()
    if (this.currentToken == ScannerToken.identifiers) {
      name = this.scanner.getIdentifier()
      if (
        !this.identifiers.has(name) ||
        this.identifiers.get(name)?.getKind() != IdentifierKind.type
      ) {
        this.errorManager.addError(
          'Typenbezeichner erwartet',
          this.scanner.getPosition()
        )
      } else {
        type = this.identifiers.get(name)?.getType() ?? type
      }
      this.currentToken = this.scanner.nextToken() //Skip Typ
    } else if (this.currentToken == ScannerToken.arrayToken) {
      this.currentToken = this.scanner.nextToken()
      let elementType = new IntegerType()
      let elementCount = 10 //Dummywert
      if (this.currentToken == ScannerToken.lessThan) {
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == ScannerToken.identifiers) {
          name = this.scanner.getIdentifier()
          if (
            !this.identifiers.has(name) ||
            this.identifiers.get(name)?.getKind() != IdentifierKind.type
          ) {
            this.errorManager.addError(
              'Typenbezeichner erwartet',
              this.scanner.getPosition()
            )
          } else {
            elementType = this.identifiers.get(name)?.getType() ?? elementType
          }
          this.currentToken = this.scanner.nextToken()
          if (this.currentToken == ScannerToken.greaterThan) {
            this.currentToken = this.scanner.nextToken()
            if (this.currentToken == ScannerToken.leftBracket) {
              this.currentToken = this.scanner.nextToken()
              if (this.currentToken == ScannerToken.number) {
                let number = this.scanner.getNumber()
                if (number > 0 && number <= 32767) {
                  elementCount = number
                } else {
                  this.errorManager.addError(
                    'Die Elementanzahl muss größer 0 und kleiner als 32768 sein.',
                    this.scanner.getPosition()
                  )
                }
                this.currentToken = this.scanner.nextToken()
                if (this.currentToken == ScannerToken.rightBracket) {
                  this.currentToken = this.scanner.nextToken()
                } else {
                  this.errorManager.addError(
                    "']' erwartet",
                    this.scanner.getPosition()
                  )
                  this.skipToLine()
                }
              } else {
                this.errorManager.addError(
                  'Zahl erwartet',
                  this.scanner.getPosition()
                )
                this.skipToLine()
              }
            } else {
              this.errorManager.addError(
                "'[' erwartet",
                this.scanner.getPosition()
              )
              this.skipToLine()
            }
          } else {
            this.errorManager.addError(
              "'>' erwartet",
              this.scanner.getPosition()
            )
            this.skipToLine()
          }
        }
      } else {
        this.errorManager.addError("'<' erwartet", this.scanner.getPosition())
        this.skipToLine()
      }
      type = new ArrayType(elementCount, elementType)
    }
    return type
  }

  /**
   * Parses a method signature, local declarations, and method body.
   *
   * @returns The compiled method identifier.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L196|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3906|Original Javascript source code}
   */
  parseMethodDeclaration(): MethodIdentifier {
    let parameterList: FrameIdentifier[] = []
    let localIdentifiers = new Map<string, FrameIdentifier>()
    let restyp = new VoidType()
    let instructions: Statement[] = []
    let methodName = 'dummy'

    this.currentToken = this.scanner.nextToken() //skip 'methode'
    if (this.currentToken == ScannerToken.identifiers) {
      methodName = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken() //skip Methodenname
    } else {
      this.errorManager.addError(
        'Methodenname erwartet',
        this.scanner.getPosition()
      )
      if (this.currentToken != ScannerToken.leftParen) {
        this.currentToken = this.scanner.nextToken() //skip was auch immer
      }
    }
    if (this.currentToken == ScannerToken.leftParen) {
      this.currentToken = this.scanner.nextToken() //skip '('
    } else {
      this.errorManager.addError("'(' erwartet", this.scanner.getPosition())
      if (
        this.currentToken != ScannerToken.rightParen &&
        this.currentToken != ScannerToken.identifiers &&
        this.currentToken != ScannerToken.line
      ) {
        this.currentToken = this.scanner.nextToken() //skip was auch immer
      }
    }
    while (
      this.currentToken == ScannerToken.identifiers
    ) //Parameterliste abarbeiten
    {
      let name = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken() //skip Bezeichner
      if (this.currentToken == ScannerToken.colon) {
        this.currentToken = this.scanner.nextToken() //skip ':'
        const type = this.parseType()
        for (const p of parameterList) {
          p.increaseOffset(type.getMemoryRequirement())
        }
        const identifier = new FrameIdentifier(
          name,
          IdentifierKind.variable,
          type,
          1
        )
        parameterList.push(identifier)
        localIdentifiers.set(name, identifier)
      } else {
        this.errorManager.addError("':' erwartet", this.scanner.getPosition())
      }
      if (this.currentToken == ScannerToken.comma) {
        this.currentToken = this.scanner.nextToken() //skip ','
      } else if (this.currentToken != ScannerToken.rightParen) {
        this.errorManager.addError("')' erwartet", this.scanner.getPosition())
        if (this.currentToken != ScannerToken.line) {
          this.currentToken = this.scanner.nextToken() //skip was auch immer
        }
      }
    }
    if (this.currentToken == ScannerToken.rightParen) {
      this.currentToken = this.scanner.nextToken() //skip ')'
    } else {
      this.errorManager.addError("')' erwartet", this.scanner.getPosition())
      if (
        this.currentToken != ScannerToken.line &&
        this.currentToken != ScannerToken.arrow
      ) {
        this.currentToken = this.scanner.nextToken() //skip was auch immer
      }
    }
    if (this.currentToken == ScannerToken.arrow) {
      this.currentToken = this.scanner.nextToken() //skip '->'
      restyp = this.parseType()
      if (restyp.getType() == Type.array) //Platz für Rückgabeadresse
      {
        for (const p of parameterList) {
          p.increaseOffset(1)
        }
      }
    }
    if (this.currentToken != ScannerToken.line) {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getPosition()
      )
      this.skipToLine()
    }
    this.currentToken = this.scanner.nextToken() //skip '\n'

    let currentOffset = -1
    while (
      this.currentToken == ScannerToken.variableToken ||
      this.currentToken == ScannerToken.line
    ) // Variablenvereinbarungen
    {
      if (this.currentToken == ScannerToken.variableToken) {
        let names = this.parseNameList(localIdentifiers)
        if (this.currentToken == ScannerToken.colon) {
          this.currentToken = this.scanner.nextToken() //Skip ':'
          const type = this.parseType()
          for (const n of names) {
            localIdentifiers.set(
              n,
              new FrameIdentifier(
                n,
                IdentifierKind.variable,
                type,
                currentOffset
              )
            )
            currentOffset -= type.getMemoryRequirement()
          }
        } else {
          this.errorManager.addError(
            'Typenbezeichner erwartet',
            this.scanner.getPosition()
          )
          this.skipToLine()
        }
        this.currentToken = this.scanner.nextToken() //Skip '\n'
      } else {
        this.currentToken = this.scanner.nextToken()
      }
    }

    if (this.currentToken != ScannerToken.endMethodsToken) {
      this.currentDepth = 0
      this.maximumDepth = 0
      instructions = this.parseBlock()
      if (this.currentToken != ScannerToken.endMethodsToken) {
        this.errorManager.addError(
          "'endemethode' erwartet",
          this.scanner.getPosition()
        )
      }
      this.currentToken = this.scanner.nextToken()
    }

    return new MethodIdentifier(
      methodName,
      -currentOffset + this.maximumDepth - 1,
      restyp,
      localIdentifiers,
      parameterList,
      instructions
    )
  }

  /**
   * Parses a sequence of statements up to the active block terminator.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L313|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4053|Original Javascript source code}
   */
  parseBlock(): Statement[] {
    let instructions = []
    while (!this.isBlockEnd() && this.currentToken != ScannerToken.eof) {
      if (this.currentToken == ScannerToken.identifiers) {
        const name = this.scanner.getIdentifier()
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == ScannerToken.leftParen) {
          instructions.push(this.ProcedureCall(name))
        } else {
          instructions.push(this.parseAssignment(name))
        }
      } else if (this.currentToken == ScannerToken.ifToken) {
        instructions.push(this.ConditionalStatement())
      } else if (this.currentToken == ScannerToken.repeatToken) {
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == ScannerToken.whileToken) {
          this.currentToken = this.scanner.nextToken()
          instructions.push(this.WhileStatement())
        } else {
          instructions.push(this.UntilStatement())
        }
      } else if (this.currentToken == ScannerToken.countToken) {
        instructions.push(this.CountStatement())
      } else if (this.currentToken == ScannerToken.forToken) {
        instructions.push(this.ForAllStatement())
      } else if (this.currentToken == ScannerToken.switchToken) {
        instructions.push(this.MultipleChoiceStatement())
      } else if (this.currentToken == ScannerToken.returnToken) {
        instructions.push(this.ReturnStatement())
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getPosition()
        )
        this.skipToLine()
        this.currentToken = this.scanner.nextToken()
      }
    }
    return instructions
  }

  /**
   * Parses an assignment target and value into a statement node.
   *
   * @param resultName - Value supplied as ergebnisName.
   *
   * @returns The parsed assignment statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L357|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4097|Original Javascript source code}
   */
  parseAssignment(resultName: string): parseAssignment {
    let index = null
    if (this.currentToken == ScannerToken.leftBracket) {
      this.currentToken = this.scanner.nextToken()
      index = this.parseOrExpression()
      if (this.currentToken == ScannerToken.rightBracket) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError("']' erwartet", this.scanner.getPosition())
      }
    }
    if (this.currentToken == ScannerToken.assignment) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'=' erwartet", this.scanner.getPosition())
      if (this.currentToken == ScannerToken.equal) //'=='
      {
        this.currentToken = this.scanner.nextToken()
      }
    }
    const ziel = new IdentifierExpression(
      this.scanner.getPosition(),
      resultName,
      index
    )
    ziel.setTarget()
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    const value = this.parseOrExpression()
    return new parseAssignment(position, line, ziel, value)
  }

  /**
   * Parses a procedure call and its comma-separated argument expressions.
   *
   * @param methodName - Method or procedure name.
   *
   * @returns The parsed procedure call.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L386|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4132|Original Javascript source code}
   */
  ProcedureCall(methodName: string): ProcedureCall {
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    this.currentToken = this.scanner.nextToken() //Skip '('
    let parameter = []
    if (this.currentToken != ScannerToken.rightParen) {
      parameter.push(this.parseOrExpression())
      while (this.currentToken == ScannerToken.comma) {
        this.currentToken = this.scanner.nextToken() //Skip ','
        parameter.push(this.parseOrExpression())
      }
    }
    if (this.currentToken != ScannerToken.rightParen) {
      this.errorManager.addError("')' erwartet", this.scanner.getPosition())
      this.skipToLine()
    } else {
      this.currentToken = this.scanner.nextToken() //Skip ')'
    }
    return new ProcedureCall(position, line, methodName, parameter)
  }

  /**
   * Parses a chain of logical OR expressions.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L410|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4153|Original Javascript source code}
   */
  parseOrExpression(): parseExpression {
    let comparison = this.parseAndExpression()
    while (this.currentToken == ScannerToken.or) {
      this.currentToken = this.scanner.nextToken()
      comparison = new BinaryExpression(
        this.scanner.getPosition(),
        ScannerToken.or,
        comparison,
        this.parseAndExpression()
      )
    }
    return comparison
  }

  /**
   * Parses a chain of logical AND expressions.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L419|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4167|Original Javascript source code}
   */
  parseAndExpression(): parseExpression {
    let comparison = this.parseComparisonExpression()
    while (this.currentToken == ScannerToken.and) {
      this.currentToken = this.scanner.nextToken()
      comparison = new BinaryExpression(
        this.scanner.getPosition(),
        ScannerToken.and,
        comparison,
        this.parseComparisonExpression()
      )
    }
    return comparison
  }

  /**
   * Parses an optional comparison between arithmetic expressions.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L428|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4181|Original Javascript source code}
   */
  parseComparisonExpression(): parseExpression {
    let leftExpression = this.parseAdditiveExpression()
    if (
      this.currentToken >= ScannerToken.equal &&
      this.currentToken <= ScannerToken.greaterThanOrEqual
    ) {
      const operator = this.currentToken
      this.currentToken = this.scanner.nextToken()
      const position = this.scanner.getPosition()
      const rightExpression = this.parseAdditiveExpression()
      leftExpression = new BinaryExpression(
        position,
        operator,
        leftExpression,
        rightExpression
      )
    }
    return leftExpression
  }

  /**
   * Parses addition and subtraction with left associativity.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L441|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4196|Original Javascript source code}
   */
  parseAdditiveExpression(): parseExpression {
    let leftSummand = this.parseMultiplicativeExpression()
    while (
      this.currentToken == ScannerToken.plus ||
      this.currentToken == ScannerToken.minus
    ) {
      const operator = this.currentToken
      this.currentToken = this.scanner.nextToken()
      const position = this.scanner.getPosition()
      const rightSummand = this.parseMultiplicativeExpression()
      leftSummand = new BinaryExpression(
        position,
        operator,
        leftSummand,
        rightSummand
      )
    }
    return leftSummand
  }

  /**
   * Parses multiplication, division, and remainder with left associativity.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L455|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4211|Original Javascript source code}
   */
  parseMultiplicativeExpression(): parseExpression {
    let leftFactor = this.parseFactor()
    while (
      this.currentToken == ScannerToken.multiply ||
      this.currentToken == ScannerToken.divide ||
      this.currentToken == ScannerToken.remainder
    ) {
      const operator = this.currentToken
      this.currentToken = this.scanner.nextToken()
      const position = this.scanner.getPosition()
      const rightFactor = this.parseFactor()
      leftFactor = new BinaryExpression(
        position,
        operator,
        leftFactor,
        rightFactor
      )
    }
    return leftFactor
  }

  /**
   * Parses a primary expression, function call, array access, or unary
   * operation.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L469|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4227|Original Javascript source code}
   */
  parseFactor(): parseExpression {
    let result
    if (this.currentToken == ScannerToken.identifiers) {
      const name = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken == ScannerToken.leftParen) {
        this.currentToken = this.scanner.nextToken() //Skip '('
        let parameter = []
        if (this.currentToken != ScannerToken.rightParen) {
          parameter.push(this.parseOrExpression())
          while (this.currentToken == ScannerToken.comma) {
            this.currentToken = this.scanner.nextToken() //Skip ','
            parameter.push(this.parseOrExpression())
          }
        }
        if (this.currentToken != ScannerToken.rightParen) {
          this.errorManager.addError("')' erwartet", this.scanner.getPosition())
          this.skipToLine()
        } else {
          this.currentToken = this.scanner.nextToken() //Skip ')'
        }
        result = new CallExpression(this.scanner.getPosition(), name, parameter)
      } else {
        let index = null
        if (this.currentToken == ScannerToken.leftBracket) {
          this.currentToken = this.scanner.nextToken()
          index = this.parseOrExpression()
          if (this.currentToken == ScannerToken.rightBracket) {
            this.currentToken = this.scanner.nextToken()
          } else {
            this.errorManager.addError(
              "']' erwartet",
              this.scanner.getPosition()
            )
            if (!this.isBlockEnd() && this.currentToken != ScannerToken.line) {
              this.currentToken = this.scanner.nextToken() // Skip, um die Quelle abzuarbeiten.
            }
          }
        }
        result = new IdentifierExpression(
          this.scanner.getPosition(),
          name,
          index
        )
      }
    } else if (this.currentToken == ScannerToken.number) {
      result = new ConstantExpression(
        this.scanner.getPosition(),
        this.scanner.getNumber()
      )
      this.currentToken = this.scanner.nextToken()
    } else if (this.currentToken == ScannerToken.leftParen) {
      this.currentToken = this.scanner.nextToken()
      result = this.parseOrExpression()
      if (this.currentToken == ScannerToken.rightParen) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError("')' erwartet", this.scanner.getPosition())
        if (!this.isBlockEnd() && this.currentToken != ScannerToken.line) {
          this.currentToken = this.scanner.nextToken() // Skip, um die Quelle abzuarbeiten.
        }
      }
    } else if (this.currentToken == ScannerToken.not) {
      this.currentToken = this.scanner.nextToken()
      result = new UnaryExpression(
        this.scanner.getPosition(),
        ScannerToken.not,
        this.parseFactor()
      )
    } else if (this.currentToken == ScannerToken.plus) {
      this.currentToken = this.scanner.nextToken()
      result = new UnaryExpression(
        this.scanner.getPosition(),
        ScannerToken.plus,
        this.parseFactor()
      )
    } else if (this.currentToken == ScannerToken.minus) {
      this.currentToken = this.scanner.nextToken()
      result = new UnaryExpression(
        this.scanner.getPosition(),
        ScannerToken.minus,
        this.parseFactor()
      )
    } else {
      this.errorManager.addError(
        "Bezeichner, Zahl 'nicht' oder '(' erwartet",
        this.scanner.getPosition()
      )
      result = new ConstantExpression(this.scanner.getPosition(), 0)
      if (!this.isBlockEnd()) {
        this.currentToken = this.scanner.nextToken() // Skip, um die Quelle abzuarbeiten.
      }
    }
    return result
  }

  /**
   * Parses a conditional with optional else-if and else branches.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L545|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4336|Original Javascript source code}
   */
  ConditionalStatement(): Statement {
    this.currentToken = this.scanner.nextToken() // Skip falls
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    const ifCondition = this.parseOrExpression()
    if (this.currentToken == ScannerToken.thenToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'dann' erwartet", this.scanner.getPosition())
    }
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getPosition()
      )
    }
    const ifInstructions = this.parseBlock()
    let elseIfInstructions: Statement[][] = [[]]
    let elseIfConditions: parseExpression[] = []
    while (this.currentToken == ScannerToken.elseIfToken) {
      this.currentToken = this.scanner.nextToken() // Skip sonstfalls
      elseIfConditions.push(this.parseOrExpression())
      if (this.currentToken == ScannerToken.thenToken) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError(
          "'dann' erwartet",
          this.scanner.getPosition()
        )
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getPosition()
        )
      }
      elseIfInstructions.push(this.parseBlock())
    }
    let elseInstructions: Statement[] = []
    if (this.currentToken == ScannerToken.elseToken) {
      this.currentToken = this.scanner.nextToken()
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getPosition()
        )
      }
      elseInstructions = this.parseBlock()
    }
    if (this.currentToken != ScannerToken.endIfToken) {
      this.errorManager.addError(
        "'endefalls' erwartet",
        this.scanner.getPosition()
      )
    }
    this.currentToken = this.scanner.nextToken()
    return new ConditionalStatement(
      position,
      line,
      ifCondition,
      ifInstructions,
      elseIfConditions,
      elseIfInstructions,
      elseInstructions
    )
  }

  /**
   * Parses a selection statement and its labeled cases.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L604|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4412|Original Javascript source code}
   */
  MultipleChoiceStatement(): Statement {
    let label: number[][] = [[]]
    let instructions: Statement[][] = [[]]
    let elseInstructions: Statement[] = []
    this.currentToken = this.scanner.nextToken() //Skip unterscheide
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    const selector = this.parseOrExpression()
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip unterscheide
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getPosition()
      )
    }
    while (this.currentToken == ScannerToken.caseToken) {
      this.currentToken = this.scanner.nextToken() //Skip fall
      let number = 0
      if (this.currentToken == ScannerToken.number) {
        number = this.scanner.getNumber()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError('Zahl erwartet', this.scanner.getPosition())
      }
      let ok = true
      for (const l of label) {
        if (l.indexOf(number) != -1) {
          this.errorManager.addError(
            'Auswahlwert darf nicht doppelt vorkommen',
            this.scanner.getPosition()
          )
          ok = false
        }
      }
      if (ok) {
        let neu = []
        neu.push(number)
        label.push(neu)
      }
      while (this.currentToken == ScannerToken.comma) {
        this.currentToken = this.scanner.nextToken()
        number = 0
        if (this.currentToken == ScannerToken.number) {
          number = this.scanner.getNumber()
          this.currentToken = this.scanner.nextToken()
        } else {
          this.errorManager.addError(
            'Zahl erwartet',
            this.scanner.getPosition()
          )
        }
        ok = true
        for (const l of label) {
          if (l.indexOf(number) != -1) {
            this.errorManager.addError(
              'Auswahlwert darf nicht doppelt vorkommen',
              this.scanner.getPosition()
            )
            ok = false
          }
        }
        if (ok) {
          label[label.length - 1].push(number)
        }
      }
      if (this.currentToken == ScannerToken.colon) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError("':' erwartet", this.scanner.getPosition())
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip unterscheide
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getPosition()
        )
      }
      instructions.push(this.parseBlock())
    }
    if (this.currentToken == ScannerToken.elseToken) {
      this.currentToken = this.scanner.nextToken() //Skip sonst
      if (this.currentToken == ScannerToken.colon) {
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError("':' erwartet", this.scanner.getPosition())
      }
      if (this.currentToken == ScannerToken.line) {
        this.currentToken = this.scanner.nextToken() //Skip unterscheide
      } else {
        this.errorManager.addError(
          'Zeilenwechsel erwartet',
          this.scanner.getPosition()
        )
      }
      elseInstructions = this.parseBlock()
    }
    if (this.currentToken == ScannerToken.endSwitchToken) {
      this.currentToken = this.scanner.nextToken() //Skip endeunterscheide
    } else {
      this.errorManager.addError(
        "'endeunterscheide' erwartet",
        this.scanner.getPosition()
      )
    }
    return new MultipleChoiceStatement(
      position,
      line,
      selector,
      label,
      instructions,
      elseInstructions
    )
  }

  /**
   * Parses a condition-first loop and its body.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L706|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4537|Original Javascript source code}
   */
  WhileStatement(): Statement {
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    const condition = this.parseOrExpression()
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getPosition()
      )
    }
    const instructions = this.parseBlock()
    if (this.currentToken != ScannerToken.endRepeatToken) {
      this.errorManager.addError(
        "'endewiederhole' erwartet",
        this.scanner.getPosition()
      )
    } else {
      this.currentToken = this.scanner.nextToken() //Skip 'endewiederhole'
    }
    return new WhileStatement(position, line, condition, instructions)
  }

  /**
   * Parses a condition-last loop and its body.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L726|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4561|Original Javascript source code}
   */
  UntilStatement(): Statement {
    const instructions = this.parseBlock()
    if (this.currentToken == ScannerToken.untilToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'bis' erwartet", this.scanner.getPosition())
    }
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    const condition = this.parseOrExpression()
    return new UntilStatement(position, line, condition, instructions)
  }

  /**
   * Parses a counted loop with bounds and an optional nonzero step.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L740|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4577|Original Javascript source code}
   */
  CountStatement(): Statement {
    let step
    let counterName
    this.currentDepth += 1
    if (this.currentDepth > this.maximumDepth) {
      this.maximumDepth = this.currentDepth
    }
    this.currentToken = this.scanner.nextToken() // Skip zähle
    if (this.currentToken == ScannerToken.identifiers) {
      counterName = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        'Bezeichner erwartet',
        this.scanner.getPosition()
      )
      counterName = 'dummy'
    }
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    if (this.currentToken == ScannerToken.fromToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'von' erwartet", this.scanner.getPosition())
    }
    const start = this.parseOrExpression()
    if (this.currentToken == ScannerToken.untilToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'bis' erwartet", this.scanner.getPosition())
    }
    const ende = this.parseOrExpression()
    if (this.currentToken == ScannerToken.stepToken) {
      this.currentToken = this.scanner.nextToken()
      let negative = false
      if (this.currentToken == ScannerToken.plus) {
        this.currentToken = this.scanner.nextToken()
      } else if (this.currentToken == ScannerToken.minus) {
        this.currentToken = this.scanner.nextToken()
        negative = true
      }
      if (this.currentToken == ScannerToken.number) {
        step = this.scanner.getNumber()
        this.currentToken = this.scanner.nextToken()
      } else {
        this.errorManager.addError('Zahl erwartet', this.scanner.getPosition())
        step = 1
      }
      if (negative) {
        step = -step
      }
      if (step == 0) {
        this.errorManager.addError(
          'Die Schrittweite darf nicht 0 sein',
          this.scanner.getPosition()
        )
        step = 1
      }
    } else {
      step = 1
    }
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getPosition()
      )
    }
    const instructions = this.parseBlock()
    if (this.currentToken == ScannerToken.endCountToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        "'endezähle' erwartet",
        this.scanner.getPosition()
      )
    }
    this.currentDepth -= 1
    return new CountStatement(
      position,
      line,
      counterName,
      start,
      ende,
      step,
      instructions
    )
  }

  /**
   * Parses a loop that iterates over every element of an array.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L820|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4676|Original Javascript source code}
   */
  ForAllStatement(): Statement {
    let valuesName
    this.currentDepth += 1
    if (this.currentDepth > this.maximumDepth) {
      this.maximumDepth = this.currentDepth
    }
    this.currentToken = this.scanner.nextToken() // Skip für
    if (this.currentToken == ScannerToken.allToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'alle' erwartet", this.scanner.getPosition())
    }
    if (this.currentToken == ScannerToken.identifiers) {
      valuesName = this.scanner.getIdentifier()
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError(
        'Bezeichner erwartet',
        this.scanner.getPosition()
      )
      valuesName = 'dummy'
    }
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    if (this.currentToken == ScannerToken.inToken) {
      this.currentToken = this.scanner.nextToken()
    } else {
      this.errorManager.addError("'in' erwartet", this.scanner.getPosition())
    }
    const werte = this.parseOrExpression()
    if (this.currentToken == ScannerToken.line) {
      this.currentToken = this.scanner.nextToken() //Skip Zeilenwechsel
    } else {
      this.errorManager.addError(
        'Zeilenwechsel erwartet',
        this.scanner.getPosition()
      )
    }
    const instructions = this.parseBlock()
    if (this.currentToken != ScannerToken.endForToken) {
      this.errorManager.addError(
        "'endefür' erwartet",
        this.scanner.getPosition()
      )
    }
    this.currentToken = this.scanner.nextToken()
    this.currentDepth -= 1
    return new ForAllStatement(position, line, valuesName, werte, instructions)
  }

  /**
   * Parses a method return statement and its optional result expression.
   *
   * @returns The parsed return statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L867|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4729|Original Javascript source code}
   */
  ReturnStatement(): ReturnStatement {
    this.currentToken = this.scanner.nextToken() // Skip 'return'
    const position = this.scanner.getPosition()
    const line = this.scanner.getLine()
    let value = null
    if (this.currentToken != ScannerToken.line) {
      value = this.parseOrExpression()
    }
    return new ReturnStatement(position, line, value)
  }

  /**
   * Emits storage for global variables and compiler-generated temporaries.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L879|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4740|Original Javascript source code}
   */
  emitVariables(): void {
    for (const identifier of this.identifiers.values()) {
      if (identifier.getKind() == IdentifierKind.variable) {
        this.output.addLabelAndInstruction(identifier.getName(), 'WORD', '0')
        if (identifier.getType().getMemoryRequirement() > 1) {
          for (
            let i = 2;
            i <= identifier.getType().getMemoryRequirement();
            i += 1
          ) {
            this.output.addInstruction('WORD', '0')
          }
        }
      }
    }
  }

  /**
   * Generates machine instructions from the parsed declarations and statements.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L892|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4753|Original Javascript source code}
   */
  secondPass(): void {
    let stack
    this.output.addInstruction('JMP', 'M$Start')

    for (let identifier of this.identifiers.values()) {
      if (identifier instanceof MethodIdentifier) {
        const method = identifier
        stack = new StackManager()
        const localLength = method.getFrameSize()
        const returnLabel = this.output.getLabelNumber()
        returnStatementExitLabel = returnLabel
        returnStatementResultType = method.getType()
        this.output.addLabel(method.getName())
        if (localLength > 0) {
          this.output.addInstruction('RSV', '$' + localLength)
          stack.allocateLocalStorage(localLength)
        }

        this.currentDepth = 0
        for (let a of method.getInstructions()) {
          a.execute(
            this.output,
            stack,
            this.identifiers,
            method.getLocalIdentifiers(),
            [],
            this.errorManager
          )
        }

        this.output.addLabel('M$' + returnLabel)
        if (localLength > 0) {
          this.output.addInstruction('REL', '$' + localLength)
          stack.incrementBy(localLength)
        }
        this.output.addInstruction('RTS', '')
      }
    }

    this.currentDepth = 0
    const returnLabel = this.output.getLabelNumber()
    stack = new StackManager()
    returnStatementExitLabel = returnLabel
    this.output.addLabel('M$Start')
    if (this.maximumProgramDepth > 0) {
      this.output.addInstruction('RSV', '$' + this.maximumProgramDepth)
      stack.allocateLocalStorage(this.maximumProgramDepth)
    }
    for (let a of this.mainInstructions) {
      a.execute(
        this.output,
        stack,
        this.identifiers,
        new Map(),
        [],
        this.errorManager
      )
    }
    this.output.addLabel('M$' + returnLabel)
    if (this.maximumProgramDepth > 0) {
      this.output.addInstruction('REL', '$' + this.maximumProgramDepth)
      stack.incrementBy(this.maximumProgramDepth)
    }
    this.output.addInstruction('HALT', '')
  }
}
