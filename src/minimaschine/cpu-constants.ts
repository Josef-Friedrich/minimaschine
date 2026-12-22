/**
 * @module
 *
 * Defines Minimaschine instruction opcodes, addressing modes, and assembler
 * instruction metadata.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuKonstanten.js
 */

interface InstructionGroup {
  name: string
  nameDe: string
}

export const instructionGroups = {
  memory: {
    name: 'Memory instructions',
    nameDe: 'Speicherbefehle'
  } as InstructionGroup
} as const

export type InstructionGroupID = keyof typeof instructionGroups

interface DocumentedAssemblyInstruction {
  /**
   * The name of the operator in upper case letters, for example `LOAD`.
   */
  name: string

  /**
   * The name of the operand in English.
   */
  operand?: 'address' | 'number'

  /**
   * The name of the operand in German.
   */
  operandDe?: 'adresse' | 'zahl'

  /**
   * The description of the operator in English.
   */
  description: string

  /**
   * The description of the operator in German.
   */
  descriptionDe: string
  group: InstructionGroupID
}

export const documentedAssemblyInstructions: Record<
  string,
  DocumentedAssemblyInstruction
> = {
  load: {
    name: 'LOAD',
    operand: 'address',
    operandDe: 'adresse',
    description:
      'Loads the value at the specified address into the accumulator.',
    descriptionDe: 'Lädt den Wert der angegebenen Adresse in den Akkumulator.',
    group: 'memory'
  }
} as const

/**
 * Numeric opcode values used by the Minimaschine instruction set.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L8|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L4|Original Javascript source code}
 */
export const instructions = {
  noop: 0,
  reset: 1,
  jsr: 5,
  rts: 6,
  rsv: 7,
  rel: 8,
  add: 10,
  sub: 11,
  mul: 12,
  div: 13,
  mod: 14,
  cmp: 15,
  divu: 16,
  modu: 17,
  mulh: 18,
  mulhu: 19,
  load: 20,
  store: 21,
  loadc: 22,
  push: 25,
  pop: 26,
  jgt: 30,
  jge: 31,
  jlt: 32,
  jle: 33,
  jeq: 34,
  jne: 35,
  jmp: 36,
  jov: 37,
  joc: 38,
  jhi: 40,
  jhs: 41,
  jlo: 42,
  jls: 43,
  and: 50,
  or: 51,
  xor: 52,
  shl: 53,
  shr: 54,
  shra: 55,
  not: 56,
  halt: 99,
  ill: -1
} as const

/**
 * Encoded addressing mode values stored alongside instruction opcodes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L51|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L49|Original Javascript source code}
 */
export const addressingModes = {
  none: 0,

  /**
   * Direct addressing, in the form `<address>`: the address component specifies
   * the address of the memory cell to be accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD 67
   *   ```
   */
  absolute: 1,

  /**
   * Immediate addressing, in the form `$<address>`: the address component is
   * the operand; "immediate" pseudo-instructions ending in `I` have the same
   * effect.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD $67
   *   ```
   *
   *   or
   *
   *   ```
   *   LOADI 67
   *   ```
   */
  immediate: 2,

  /**
   * Indirect addressing, in the form `(<address>)`: the address component
   * specifies a memory cell that contains the address of the memory cell to be
   * accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD (67)
   *   ```
   */
  indirect: 3,

  /**
   * Offset addressing in the form `<address>(SP)`: the sum of the address and
   * the stack pointer value specifies the address of the memory cell to be
   * accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD 67(SP)
   *   ```
   */
  offset: 4,

  /**
   * Offset-indirect addressing in the form `@<address>(SP)`: the sum of the
   * address and the stack pointer value specifies a memory cell that contains
   * the address of the memory cell to be accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD @67(SP)
   *   ```
   */
  offsetIndirect: 5,

  /**
   * Immediate-offset addressing in the form `$<address>(SP)`: the address
   * component — i.e., the sum of the stack pointer value and the address —
   * serves as the operand.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD $67(SP)
   *   ```
   */
  offsetImmediate: 6
} as const

/**
 * Maps assembler mnemonics to opcodes and opcodes back to display mnemonics.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L58|Original Javascript source code}
 */
export class AssemblerInstructions {
  declare private instructions: Map<string, number>

  declare private reversed: Map<number, string>
  /**
   * Builds the instruction lookup tables, including supported aliases.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L59|Original Javascript source code}
   */
  constructor() {
    this.instructions = new Map()
    this.reversed = new Map()
    const i = instructions
    this.instructions.set('NOOP', i.noop)
    this.instructions.set('HOLD', i.halt)
    this.instructions.set('HALT', i.halt)
    this.instructions.set('RESET', i.reset)
    this.instructions.set('PUSH', i.push)
    this.instructions.set('POP', i.pop)
    this.instructions.set('RSV', i.rsv)
    this.instructions.set('REL', i.rel)
    this.instructions.set('JSR', i.jsr)
    this.instructions.set('RTS', i.rts)
    this.instructions.set('NOT', i.not)
    this.instructions.set('ADD', i.add)
    this.instructions.set('SUB', i.sub)
    this.instructions.set('MUL', i.mul)
    this.instructions.set('DIV', i.div)
    this.instructions.set('MOD', i.mod)
    this.instructions.set('CMP', i.cmp)
    this.instructions.set('DIVU', i.divu)
    this.instructions.set('MODU', i.modu)
    this.instructions.set('MULH', i.mulh)
    this.instructions.set('MULHU', i.mulhu)
    this.instructions.set('AND', i.and)
    this.instructions.set('OR', i.or)
    this.instructions.set('XOR', i.xor)
    this.instructions.set('SHL', i.shl)
    this.instructions.set('SHR', i.shr)
    this.instructions.set('SHRA', i.shra)
    this.instructions.set('LOAD', i.load)
    this.instructions.set('LOADC', i.loadc)
    this.instructions.set('STORE', i.store)
    this.instructions.set('JGT', i.jgt)
    this.instructions.set('JGE', i.jge)
    this.instructions.set('JLT', i.jlt)
    this.instructions.set('JLE', i.jle)
    this.instructions.set('JEQ', i.jeq)
    this.instructions.set('JNE', i.jne)
    this.instructions.set('JOV', i.jov)
    this.instructions.set('JOC', i.joc)
    this.instructions.set('JHI', i.jhi)
    this.instructions.set('JHS', i.jhs)
    this.instructions.set('JLO', i.jlo)
    this.instructions.set('JLS', i.jls)

    // Alternative names for conditional jumps
    this.instructions.set('JMPP', i.jgt)
    this.instructions.set('JMPNN', i.jge)
    this.instructions.set('JMPN', i.jlt)
    this.instructions.set('JMPNP', i.jle)
    this.instructions.set('JMPZ', i.jeq)
    this.instructions.set('JMPNZ', i.jne)
    this.instructions.set('JMP', i.jmp)
    this.instructions.set('JMPV', i.jov)
    this.instructions.set('JMPC', i.joc)

    // Alternative formats
    this.instructions.set('ADDI', i.add + 300)
    this.instructions.set('SUBI', i.sub + 300)
    this.instructions.set('MULI', i.mul + 300)
    this.instructions.set('DIVI', i.div + 300)
    this.instructions.set('MODI', i.mod + 300)
    this.instructions.set('CMPI', i.cmp + 300)
    this.instructions.set('DIVUI', i.divu + 300)
    this.instructions.set('MODUI', i.modu + 300)
    this.instructions.set('MULHI', i.mulh + 300)
    this.instructions.set('MULHUI', i.mulhu + 300)
    this.instructions.set('ANDI', i.and + 300)
    this.instructions.set('ORI', i.or + 300)
    this.instructions.set('XORI', i.xor + 300)
    this.instructions.set('SHLI', i.shl + 300)
    this.instructions.set('SHRI', i.shr + 300)
    this.instructions.set('SHRAI', i.shra + 300)
    this.instructions.set('LOADI', i.load + 300)
    this.instructions.set('CALL', i.jsr)
    this.instructions.set('RETURN', i.rts)

    this.instructions.set('WORD', -256)

    this.instructions.set('noop', i.noop)
    this.instructions.set('hold', i.halt)
    this.instructions.set('halt', i.halt)
    this.instructions.set('reset', i.reset)
    this.instructions.set('push', i.push)
    this.instructions.set('pop', i.pop)
    this.instructions.set('rsv', i.rsv)
    this.instructions.set('rel', i.rel)
    this.instructions.set('jsr', i.jsr)
    this.instructions.set('rts', i.rts)
    this.instructions.set('not', i.not)
    this.instructions.set('add', i.add)
    this.instructions.set('sub', i.sub)
    this.instructions.set('mul', i.mul)
    this.instructions.set('div', i.div)
    this.instructions.set('mod', i.mod)
    this.instructions.set('cmp', i.cmp)
    this.instructions.set('divu', i.divu)
    this.instructions.set('modu', i.modu)
    this.instructions.set('mulh', i.mulh)
    this.instructions.set('mulhu', i.mulhu)
    this.instructions.set('and', i.and)
    this.instructions.set('or', i.or)
    this.instructions.set('xor', i.xor)
    this.instructions.set('shl', i.shl)
    this.instructions.set('shr', i.shr)
    this.instructions.set('shra', i.shra)
    this.instructions.set('load', i.load)
    this.instructions.set('loadc', i.loadc)
    this.instructions.set('store', i.store)
    this.instructions.set('jgt', i.jgt)
    this.instructions.set('jge', i.jge)
    this.instructions.set('jlt', i.jlt)
    this.instructions.set('jle', i.jle)
    this.instructions.set('jeq', i.jeq)
    this.instructions.set('jne', i.jne)
    this.instructions.set('jov', i.jov)
    this.instructions.set('joc', i.joc)
    this.instructions.set('jhi', i.jhi)
    this.instructions.set('jhs', i.jhs)
    this.instructions.set('jlo', i.jlo)
    this.instructions.set('jls', i.jls)

    this.instructions.set('jmpp', i.jgt)
    this.instructions.set('jmpnn', i.jge)
    this.instructions.set('jmpn', i.jlt)
    this.instructions.set('jmpnp', i.jle)
    this.instructions.set('jmpz', i.jeq)
    this.instructions.set('jmpnz', i.jne)
    this.instructions.set('jmp', i.jmp)
    this.instructions.set('jmpv', i.jov)
    this.instructions.set('jmpc', i.joc)

    // Alternative formats
    this.instructions.set('addi', i.add + 300)
    this.instructions.set('subi', i.sub + 300)
    this.instructions.set('muli', i.mul + 300)
    this.instructions.set('divi', i.div + 300)
    this.instructions.set('modi', i.mod + 300)
    this.instructions.set('cmpi', i.cmp + 300)
    this.instructions.set('divui', i.divu + 300)
    this.instructions.set('modui', i.modu + 300)
    this.instructions.set('mulhi', i.mulh + 300)
    this.instructions.set('mulhui', i.mulhu + 300)
    this.instructions.set('andi', i.and + 300)
    this.instructions.set('ori', i.or + 300)
    this.instructions.set('xori', i.xor + 300)
    this.instructions.set('shli', i.shl + 300)
    this.instructions.set('shri', i.shr + 300)
    this.instructions.set('shrai', i.shra + 300)
    this.instructions.set('loadi', i.load + 300)
    this.instructions.set('word', -256)
    this.instructions.set('call', i.jsr)
    this.instructions.set('return', i.rts)

    this.reversed.set(i.noop, 'NOOP')
    this.reversed.set(i.halt, 'HALT')
    this.reversed.set(i.reset, 'RESET')
    this.reversed.set(i.push, 'PUSH')
    this.reversed.set(i.pop, 'POP')
    this.reversed.set(i.rsv, 'RSV')
    this.reversed.set(i.rel, 'REL')
    this.reversed.set(i.jsr, 'JSR')
    this.reversed.set(i.rts, 'RTS')
    this.reversed.set(i.not, 'NOT')
    this.reversed.set(i.add, 'ADD')
    this.reversed.set(i.sub, 'SUB')
    this.reversed.set(i.mul, 'MUL')
    this.reversed.set(i.div, 'DIV')
    this.reversed.set(i.mod, 'MOD')
    this.reversed.set(i.cmp, 'CMP')
    this.reversed.set(i.divu, 'DIVU')
    this.reversed.set(i.modu, 'MODU')
    this.reversed.set(i.mulh, 'MULH')
    this.reversed.set(i.mulhu, 'MULHU')
    this.reversed.set(i.and, 'AND')
    this.reversed.set(i.or, 'OR')
    this.reversed.set(i.xor, 'XOR')
    this.reversed.set(i.shl, 'SHL')
    this.reversed.set(i.shr, 'SHR')
    this.reversed.set(i.shra, 'SHRA')
    this.reversed.set(i.load, 'LOAD')
    this.reversed.set(i.loadc, 'LOADC')
    this.reversed.set(i.store, 'STORE')
    this.reversed.set(i.jgt, 'JMPP')
    this.reversed.set(i.jge, 'JMPNN')
    this.reversed.set(i.jlt, 'JMPN')
    this.reversed.set(i.jle, 'JMPNP')
    this.reversed.set(i.jeq, 'JMPZ')
    this.reversed.set(i.jne, 'JMPNZ')
    this.reversed.set(i.jmp, 'JMP')
    this.reversed.set(i.jov, 'JMPV')
    this.reversed.set(i.joc, 'JMPC')
    this.reversed.set(i.jhi, 'JHI')
    this.reversed.set(i.jhs, 'JHS')
    this.reversed.set(i.jlo, 'JLO')
    this.reversed.set(i.jls, 'JLS')
  }

  /**
   * Reports whether a mnemonic is recognized by the assembler.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L201|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L255|Original Javascript source code}
   */
  hasMnemonic(name: string): boolean {
    return this.instructions.has(name)
  }

  /**
   * Returns the opcode associated with a mnemonic, if it is known.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L205|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L259|Original Javascript source code}
   */
  getOpcode(name: string): number | undefined {
    return this.instructions.get(name)
  }

  /**
   * Returns the canonical display mnemonic for an opcode.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L209|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L263|Original Javascript source code}
   */
  getMnemonic(op: number): string {
    if (op == -1) {
      return ''
    } else {
      return this.reversed.get(op) ?? '---'
    }
  }
}

/**
 * Shared assembler mnemonic lookup.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L10|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L273|Original Javascript source code}
 */
export const assemblerInstructions = new AssemblerInstructions()
