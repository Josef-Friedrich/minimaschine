/**
 * @module
 *
 * Defines Minimaschine instruction opcodes, addressing modes, and assembler
 * instruction metadata.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuKonstanten.js
 */

/**
 * Numeric opcode values used by the Minimaschine instruction set.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L8|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L4|Original Javascript source code}
 */
export const CpuInstructions: Record<string, number> = {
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
}

/**
 * Encoded addressing mode values stored alongside instruction opcodes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L51|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L49|Original Javascript source code}
 */
export const CpuAddressingModes: Record<string, number> = {
  none: 0,
  absolute: 1,
  immediate: 2,
  indirect: 3,
  offset: 4,
  offsetIndirect: 5,
  offsetImmediate: 6
}

/**
 * Maps assembler mnemonics to opcodes and opcodes back to display mnemonics.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L58|Original Javascript source code}
 */
export class AssemblerInstructions {
  declare instructionTable: Map<string, number>
  declare reverseTable: Map<number, string>
  /**
   * Builds the instruction lookup tables, including supported aliases.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L59|Original Javascript source code}
   */
  constructor() {
    this.instructionTable = new Map()
    this.reverseTable = new Map()
    this.instructionTable.set('NOOP', CpuInstructions.noop)
    this.instructionTable.set('HOLD', CpuInstructions.halt)
    this.instructionTable.set('HALT', CpuInstructions.halt)
    this.instructionTable.set('RESET', CpuInstructions.reset)
    this.instructionTable.set('PUSH', CpuInstructions.push)
    this.instructionTable.set('POP', CpuInstructions.pop)
    this.instructionTable.set('RSV', CpuInstructions.rsv)
    this.instructionTable.set('REL', CpuInstructions.rel)
    this.instructionTable.set('JSR', CpuInstructions.jsr)
    this.instructionTable.set('RTS', CpuInstructions.rts)
    this.instructionTable.set('NOT', CpuInstructions.not)
    this.instructionTable.set('ADD', CpuInstructions.add)
    this.instructionTable.set('SUB', CpuInstructions.sub)
    this.instructionTable.set('MUL', CpuInstructions.mul)
    this.instructionTable.set('DIV', CpuInstructions.div)
    this.instructionTable.set('MOD', CpuInstructions.mod)
    this.instructionTable.set('CMP', CpuInstructions.cmp)
    this.instructionTable.set('DIVU', CpuInstructions.divu)
    this.instructionTable.set('MODU', CpuInstructions.modu)
    this.instructionTable.set('MULH', CpuInstructions.mulh)
    this.instructionTable.set('MULHU', CpuInstructions.mulhu)
    this.instructionTable.set('AND', CpuInstructions.and)
    this.instructionTable.set('OR', CpuInstructions.or)
    this.instructionTable.set('XOR', CpuInstructions.xor)
    this.instructionTable.set('SHL', CpuInstructions.shl)
    this.instructionTable.set('SHR', CpuInstructions.shr)
    this.instructionTable.set('SHRA', CpuInstructions.shra)
    this.instructionTable.set('LOAD', CpuInstructions.load)
    this.instructionTable.set('LOADC', CpuInstructions.loadc)
    this.instructionTable.set('STORE', CpuInstructions.store)
    this.instructionTable.set('JGT', CpuInstructions.jgt)
    this.instructionTable.set('JGE', CpuInstructions.jge)
    this.instructionTable.set('JLT', CpuInstructions.jlt)
    this.instructionTable.set('JLE', CpuInstructions.jle)
    this.instructionTable.set('JEQ', CpuInstructions.jeq)
    this.instructionTable.set('JNE', CpuInstructions.jne)
    this.instructionTable.set('JOV', CpuInstructions.jov)
    this.instructionTable.set('JOC', CpuInstructions.joc)
    this.instructionTable.set('JHI', CpuInstructions.jhi)
    this.instructionTable.set('JHS', CpuInstructions.jhs)
    this.instructionTable.set('JLO', CpuInstructions.jlo)
    this.instructionTable.set('JLS', CpuInstructions.jls)
    //Alternativenamen für bedingte Sprünge
    this.instructionTable.set('JMPP', CpuInstructions.jgt)
    this.instructionTable.set('JMPNN', CpuInstructions.jge)
    this.instructionTable.set('JMPN', CpuInstructions.jlt)
    this.instructionTable.set('JMPNP', CpuInstructions.jle)
    this.instructionTable.set('JMPZ', CpuInstructions.jeq)
    this.instructionTable.set('JMPNZ', CpuInstructions.jne)
    this.instructionTable.set('JMP', CpuInstructions.jmp)
    this.instructionTable.set('JMPV', CpuInstructions.jov)
    this.instructionTable.set('JMPC', CpuInstructions.joc)
    //Alternativformate
    this.instructionTable.set('ADDI', CpuInstructions.add + 300)
    this.instructionTable.set('SUBI', CpuInstructions.sub + 300)
    this.instructionTable.set('MULI', CpuInstructions.mul + 300)
    this.instructionTable.set('DIVI', CpuInstructions.div + 300)
    this.instructionTable.set('MODI', CpuInstructions.mod + 300)
    this.instructionTable.set('CMPI', CpuInstructions.cmp + 300)
    this.instructionTable.set('DIVUI', CpuInstructions.divu + 300)
    this.instructionTable.set('MODUI', CpuInstructions.modu + 300)
    this.instructionTable.set('MULHI', CpuInstructions.mulh + 300)
    this.instructionTable.set('MULHUI', CpuInstructions.mulhu + 300)
    this.instructionTable.set('ANDI', CpuInstructions.and + 300)
    this.instructionTable.set('ORI', CpuInstructions.or + 300)
    this.instructionTable.set('XORI', CpuInstructions.xor + 300)
    this.instructionTable.set('SHLI', CpuInstructions.shl + 300)
    this.instructionTable.set('SHRI', CpuInstructions.shr + 300)
    this.instructionTable.set('SHRAI', CpuInstructions.shra + 300)
    this.instructionTable.set('LOADI', CpuInstructions.load + 300)
    this.instructionTable.set('CALL', CpuInstructions.jsr)
    this.instructionTable.set('RETURN', CpuInstructions.rts)

    this.instructionTable.set('WORD', -256)

    this.instructionTable.set('noop', CpuInstructions.noop)
    this.instructionTable.set('hold', CpuInstructions.halt)
    this.instructionTable.set('halt', CpuInstructions.halt)
    this.instructionTable.set('reset', CpuInstructions.reset)
    this.instructionTable.set('push', CpuInstructions.push)
    this.instructionTable.set('pop', CpuInstructions.pop)
    this.instructionTable.set('rsv', CpuInstructions.rsv)
    this.instructionTable.set('rel', CpuInstructions.rel)
    this.instructionTable.set('jsr', CpuInstructions.jsr)
    this.instructionTable.set('rts', CpuInstructions.rts)
    this.instructionTable.set('not', CpuInstructions.not)
    this.instructionTable.set('add', CpuInstructions.add)
    this.instructionTable.set('sub', CpuInstructions.sub)
    this.instructionTable.set('mul', CpuInstructions.mul)
    this.instructionTable.set('div', CpuInstructions.div)
    this.instructionTable.set('mod', CpuInstructions.mod)
    this.instructionTable.set('cmp', CpuInstructions.cmp)
    this.instructionTable.set('divu', CpuInstructions.divu)
    this.instructionTable.set('modu', CpuInstructions.modu)
    this.instructionTable.set('mulh', CpuInstructions.mulh)
    this.instructionTable.set('mulhu', CpuInstructions.mulhu)
    this.instructionTable.set('and', CpuInstructions.and)
    this.instructionTable.set('or', CpuInstructions.or)
    this.instructionTable.set('xor', CpuInstructions.xor)
    this.instructionTable.set('shl', CpuInstructions.shl)
    this.instructionTable.set('shr', CpuInstructions.shr)
    this.instructionTable.set('shra', CpuInstructions.shra)
    this.instructionTable.set('load', CpuInstructions.load)
    this.instructionTable.set('loadc', CpuInstructions.loadc)
    this.instructionTable.set('store', CpuInstructions.store)
    this.instructionTable.set('jgt', CpuInstructions.jgt)
    this.instructionTable.set('jge', CpuInstructions.jge)
    this.instructionTable.set('jlt', CpuInstructions.jlt)
    this.instructionTable.set('jle', CpuInstructions.jle)
    this.instructionTable.set('jeq', CpuInstructions.jeq)
    this.instructionTable.set('jne', CpuInstructions.jne)
    this.instructionTable.set('jov', CpuInstructions.jov)
    this.instructionTable.set('joc', CpuInstructions.joc)
    this.instructionTable.set('jhi', CpuInstructions.jhi)
    this.instructionTable.set('jhs', CpuInstructions.jhs)
    this.instructionTable.set('jlo', CpuInstructions.jlo)
    this.instructionTable.set('jls', CpuInstructions.jls)

    this.instructionTable.set('jmpp', CpuInstructions.jgt)
    this.instructionTable.set('jmpnn', CpuInstructions.jge)
    this.instructionTable.set('jmpn', CpuInstructions.jlt)
    this.instructionTable.set('jmpnp', CpuInstructions.jle)
    this.instructionTable.set('jmpz', CpuInstructions.jeq)
    this.instructionTable.set('jmpnz', CpuInstructions.jne)
    this.instructionTable.set('jmp', CpuInstructions.jmp)
    this.instructionTable.set('jmpv', CpuInstructions.jov)
    this.instructionTable.set('jmpc', CpuInstructions.joc)
    //Alternativformate
    this.instructionTable.set('addi', CpuInstructions.add + 300)
    this.instructionTable.set('subi', CpuInstructions.sub + 300)
    this.instructionTable.set('muli', CpuInstructions.mul + 300)
    this.instructionTable.set('divi', CpuInstructions.div + 300)
    this.instructionTable.set('modi', CpuInstructions.mod + 300)
    this.instructionTable.set('cmpi', CpuInstructions.cmp + 300)
    this.instructionTable.set('divui', CpuInstructions.divu + 300)
    this.instructionTable.set('modui', CpuInstructions.modu + 300)
    this.instructionTable.set('mulhi', CpuInstructions.mulh + 300)
    this.instructionTable.set('mulhui', CpuInstructions.mulhu + 300)
    this.instructionTable.set('andi', CpuInstructions.and + 300)
    this.instructionTable.set('ori', CpuInstructions.or + 300)
    this.instructionTable.set('xori', CpuInstructions.xor + 300)
    this.instructionTable.set('shli', CpuInstructions.shl + 300)
    this.instructionTable.set('shri', CpuInstructions.shr + 300)
    this.instructionTable.set('shrai', CpuInstructions.shra + 300)
    this.instructionTable.set('loadi', CpuInstructions.load + 300)
    this.instructionTable.set('word', -256)
    this.instructionTable.set('call', CpuInstructions.jsr)
    this.instructionTable.set('return', CpuInstructions.rts)

    this.reverseTable.set(CpuInstructions.noop, 'NOOP')
    this.reverseTable.set(CpuInstructions.halt, 'HALT')
    this.reverseTable.set(CpuInstructions.reset, 'RESET')
    this.reverseTable.set(CpuInstructions.push, 'PUSH')
    this.reverseTable.set(CpuInstructions.pop, 'POP')
    this.reverseTable.set(CpuInstructions.rsv, 'RSV')
    this.reverseTable.set(CpuInstructions.rel, 'REL')
    this.reverseTable.set(CpuInstructions.jsr, 'JSR')
    this.reverseTable.set(CpuInstructions.rts, 'RTS')
    this.reverseTable.set(CpuInstructions.not, 'NOT')
    this.reverseTable.set(CpuInstructions.add, 'ADD')
    this.reverseTable.set(CpuInstructions.sub, 'SUB')
    this.reverseTable.set(CpuInstructions.mul, 'MUL')
    this.reverseTable.set(CpuInstructions.div, 'DIV')
    this.reverseTable.set(CpuInstructions.mod, 'MOD')
    this.reverseTable.set(CpuInstructions.cmp, 'CMP')
    this.reverseTable.set(CpuInstructions.divu, 'DIVU')
    this.reverseTable.set(CpuInstructions.modu, 'MODU')
    this.reverseTable.set(CpuInstructions.mulh, 'MULH')
    this.reverseTable.set(CpuInstructions.mulhu, 'MULHU')
    this.reverseTable.set(CpuInstructions.and, 'AND')
    this.reverseTable.set(CpuInstructions.or, 'OR')
    this.reverseTable.set(CpuInstructions.xor, 'XOR')
    this.reverseTable.set(CpuInstructions.shl, 'SHL')
    this.reverseTable.set(CpuInstructions.shr, 'SHR')
    this.reverseTable.set(CpuInstructions.shra, 'SHRA')
    this.reverseTable.set(CpuInstructions.load, 'LOAD')
    this.reverseTable.set(CpuInstructions.loadc, 'LOADC')
    this.reverseTable.set(CpuInstructions.store, 'STORE')
    this.reverseTable.set(CpuInstructions.jgt, 'JMPP')
    this.reverseTable.set(CpuInstructions.jge, 'JMPNN')
    this.reverseTable.set(CpuInstructions.jlt, 'JMPN')
    this.reverseTable.set(CpuInstructions.jle, 'JMPNP')
    this.reverseTable.set(CpuInstructions.jeq, 'JMPZ')
    this.reverseTable.set(CpuInstructions.jne, 'JMPNZ')
    this.reverseTable.set(CpuInstructions.jmp, 'JMP')
    this.reverseTable.set(CpuInstructions.jov, 'JMPV')
    this.reverseTable.set(CpuInstructions.joc, 'JMPC')
    this.reverseTable.set(CpuInstructions.jhi, 'JHI')
    this.reverseTable.set(CpuInstructions.jhs, 'JHS')
    this.reverseTable.set(CpuInstructions.jlo, 'JLO')
    this.reverseTable.set(CpuInstructions.jls, 'JLS')
  }

  /**
   * Reports whether a mnemonic is recognized by the assembler.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L201|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L255|Original Javascript source code}
   */
  hasMnemonic(name: string): boolean {
    return this.instructionTable.has(name)
  }

  /**
   * Returns the opcode associated with a mnemonic, if it is known.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L205|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L259|Original Javascript source code}
   */
  getOpcode(name: string): number | undefined {
    return this.instructionTable.get(name)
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
      return this.reverseTable.get(op) ?? '---'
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
