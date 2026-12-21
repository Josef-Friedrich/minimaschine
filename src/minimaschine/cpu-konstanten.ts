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
export const CpuBefehle: Record<string, number> = {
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
export const CpuAdrArten: Record<string, number> = {
  keineadr: 0,
  absadr: 1,
  immedadr: 2,
  indadr: 3,
  offsetadr: 4,
  offsetindadr: 5,
  offsetimmedadr: 6
}

/**
 * Maps assembler mnemonics to opcodes and opcodes back to display mnemonics.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L58|Original Javascript source code}
 */
export class AssemblerBefehle {
  declare befehlstabelle: Map<string, number>
  declare reversetabelle: Map<number, string>
  /**
   * Builds the instruction lookup tables, including supported aliases.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L59|Original Javascript source code}
   */
  constructor() {
    this.befehlstabelle = new Map()
    this.reversetabelle = new Map()
    this.befehlstabelle.set('NOOP', CpuBefehle.noop)
    this.befehlstabelle.set('HOLD', CpuBefehle.halt)
    this.befehlstabelle.set('HALT', CpuBefehle.halt)
    this.befehlstabelle.set('RESET', CpuBefehle.reset)
    this.befehlstabelle.set('PUSH', CpuBefehle.push)
    this.befehlstabelle.set('POP', CpuBefehle.pop)
    this.befehlstabelle.set('RSV', CpuBefehle.rsv)
    this.befehlstabelle.set('REL', CpuBefehle.rel)
    this.befehlstabelle.set('JSR', CpuBefehle.jsr)
    this.befehlstabelle.set('RTS', CpuBefehle.rts)
    this.befehlstabelle.set('NOT', CpuBefehle.not)
    this.befehlstabelle.set('ADD', CpuBefehle.add)
    this.befehlstabelle.set('SUB', CpuBefehle.sub)
    this.befehlstabelle.set('MUL', CpuBefehle.mul)
    this.befehlstabelle.set('DIV', CpuBefehle.div)
    this.befehlstabelle.set('MOD', CpuBefehle.mod)
    this.befehlstabelle.set('CMP', CpuBefehle.cmp)
    this.befehlstabelle.set('DIVU', CpuBefehle.divu)
    this.befehlstabelle.set('MODU', CpuBefehle.modu)
    this.befehlstabelle.set('MULH', CpuBefehle.mulh)
    this.befehlstabelle.set('MULHU', CpuBefehle.mulhu)
    this.befehlstabelle.set('AND', CpuBefehle.and)
    this.befehlstabelle.set('OR', CpuBefehle.or)
    this.befehlstabelle.set('XOR', CpuBefehle.xor)
    this.befehlstabelle.set('SHL', CpuBefehle.shl)
    this.befehlstabelle.set('SHR', CpuBefehle.shr)
    this.befehlstabelle.set('SHRA', CpuBefehle.shra)
    this.befehlstabelle.set('LOAD', CpuBefehle.load)
    this.befehlstabelle.set('LOADC', CpuBefehle.loadc)
    this.befehlstabelle.set('STORE', CpuBefehle.store)
    this.befehlstabelle.set('JGT', CpuBefehle.jgt)
    this.befehlstabelle.set('JGE', CpuBefehle.jge)
    this.befehlstabelle.set('JLT', CpuBefehle.jlt)
    this.befehlstabelle.set('JLE', CpuBefehle.jle)
    this.befehlstabelle.set('JEQ', CpuBefehle.jeq)
    this.befehlstabelle.set('JNE', CpuBefehle.jne)
    this.befehlstabelle.set('JOV', CpuBefehle.jov)
    this.befehlstabelle.set('JOC', CpuBefehle.joc)
    this.befehlstabelle.set('JHI', CpuBefehle.jhi)
    this.befehlstabelle.set('JHS', CpuBefehle.jhs)
    this.befehlstabelle.set('JLO', CpuBefehle.jlo)
    this.befehlstabelle.set('JLS', CpuBefehle.jls)
    //Alternativenamen für bedingte Sprünge
    this.befehlstabelle.set('JMPP', CpuBefehle.jgt)
    this.befehlstabelle.set('JMPNN', CpuBefehle.jge)
    this.befehlstabelle.set('JMPN', CpuBefehle.jlt)
    this.befehlstabelle.set('JMPNP', CpuBefehle.jle)
    this.befehlstabelle.set('JMPZ', CpuBefehle.jeq)
    this.befehlstabelle.set('JMPNZ', CpuBefehle.jne)
    this.befehlstabelle.set('JMP', CpuBefehle.jmp)
    this.befehlstabelle.set('JMPV', CpuBefehle.jov)
    this.befehlstabelle.set('JMPC', CpuBefehle.joc)
    //Alternativformate
    this.befehlstabelle.set('ADDI', CpuBefehle.add + 300)
    this.befehlstabelle.set('SUBI', CpuBefehle.sub + 300)
    this.befehlstabelle.set('MULI', CpuBefehle.mul + 300)
    this.befehlstabelle.set('DIVI', CpuBefehle.div + 300)
    this.befehlstabelle.set('MODI', CpuBefehle.mod + 300)
    this.befehlstabelle.set('CMPI', CpuBefehle.cmp + 300)
    this.befehlstabelle.set('DIVUI', CpuBefehle.divu + 300)
    this.befehlstabelle.set('MODUI', CpuBefehle.modu + 300)
    this.befehlstabelle.set('MULHI', CpuBefehle.mulh + 300)
    this.befehlstabelle.set('MULHUI', CpuBefehle.mulhu + 300)
    this.befehlstabelle.set('ANDI', CpuBefehle.and + 300)
    this.befehlstabelle.set('ORI', CpuBefehle.or + 300)
    this.befehlstabelle.set('XORI', CpuBefehle.xor + 300)
    this.befehlstabelle.set('SHLI', CpuBefehle.shl + 300)
    this.befehlstabelle.set('SHRI', CpuBefehle.shr + 300)
    this.befehlstabelle.set('SHRAI', CpuBefehle.shra + 300)
    this.befehlstabelle.set('LOADI', CpuBefehle.load + 300)
    this.befehlstabelle.set('CALL', CpuBefehle.jsr)
    this.befehlstabelle.set('RETURN', CpuBefehle.rts)

    this.befehlstabelle.set('WORD', -256)

    this.befehlstabelle.set('noop', CpuBefehle.noop)
    this.befehlstabelle.set('hold', CpuBefehle.halt)
    this.befehlstabelle.set('halt', CpuBefehle.halt)
    this.befehlstabelle.set('reset', CpuBefehle.reset)
    this.befehlstabelle.set('push', CpuBefehle.push)
    this.befehlstabelle.set('pop', CpuBefehle.pop)
    this.befehlstabelle.set('rsv', CpuBefehle.rsv)
    this.befehlstabelle.set('rel', CpuBefehle.rel)
    this.befehlstabelle.set('jsr', CpuBefehle.jsr)
    this.befehlstabelle.set('rts', CpuBefehle.rts)
    this.befehlstabelle.set('not', CpuBefehle.not)
    this.befehlstabelle.set('add', CpuBefehle.add)
    this.befehlstabelle.set('sub', CpuBefehle.sub)
    this.befehlstabelle.set('mul', CpuBefehle.mul)
    this.befehlstabelle.set('div', CpuBefehle.div)
    this.befehlstabelle.set('mod', CpuBefehle.mod)
    this.befehlstabelle.set('cmp', CpuBefehle.cmp)
    this.befehlstabelle.set('divu', CpuBefehle.divu)
    this.befehlstabelle.set('modu', CpuBefehle.modu)
    this.befehlstabelle.set('mulh', CpuBefehle.mulh)
    this.befehlstabelle.set('mulhu', CpuBefehle.mulhu)
    this.befehlstabelle.set('and', CpuBefehle.and)
    this.befehlstabelle.set('or', CpuBefehle.or)
    this.befehlstabelle.set('xor', CpuBefehle.xor)
    this.befehlstabelle.set('shl', CpuBefehle.shl)
    this.befehlstabelle.set('shr', CpuBefehle.shr)
    this.befehlstabelle.set('shra', CpuBefehle.shra)
    this.befehlstabelle.set('load', CpuBefehle.load)
    this.befehlstabelle.set('loadc', CpuBefehle.loadc)
    this.befehlstabelle.set('store', CpuBefehle.store)
    this.befehlstabelle.set('jgt', CpuBefehle.jgt)
    this.befehlstabelle.set('jge', CpuBefehle.jge)
    this.befehlstabelle.set('jlt', CpuBefehle.jlt)
    this.befehlstabelle.set('jle', CpuBefehle.jle)
    this.befehlstabelle.set('jeq', CpuBefehle.jeq)
    this.befehlstabelle.set('jne', CpuBefehle.jne)
    this.befehlstabelle.set('jov', CpuBefehle.jov)
    this.befehlstabelle.set('joc', CpuBefehle.joc)
    this.befehlstabelle.set('jhi', CpuBefehle.jhi)
    this.befehlstabelle.set('jhs', CpuBefehle.jhs)
    this.befehlstabelle.set('jlo', CpuBefehle.jlo)
    this.befehlstabelle.set('jls', CpuBefehle.jls)

    this.befehlstabelle.set('jmpp', CpuBefehle.jgt)
    this.befehlstabelle.set('jmpnn', CpuBefehle.jge)
    this.befehlstabelle.set('jmpn', CpuBefehle.jlt)
    this.befehlstabelle.set('jmpnp', CpuBefehle.jle)
    this.befehlstabelle.set('jmpz', CpuBefehle.jeq)
    this.befehlstabelle.set('jmpnz', CpuBefehle.jne)
    this.befehlstabelle.set('jmp', CpuBefehle.jmp)
    this.befehlstabelle.set('jmpv', CpuBefehle.jov)
    this.befehlstabelle.set('jmpc', CpuBefehle.joc)
    //Alternativformate
    this.befehlstabelle.set('addi', CpuBefehle.add + 300)
    this.befehlstabelle.set('subi', CpuBefehle.sub + 300)
    this.befehlstabelle.set('muli', CpuBefehle.mul + 300)
    this.befehlstabelle.set('divi', CpuBefehle.div + 300)
    this.befehlstabelle.set('modi', CpuBefehle.mod + 300)
    this.befehlstabelle.set('cmpi', CpuBefehle.cmp + 300)
    this.befehlstabelle.set('divui', CpuBefehle.divu + 300)
    this.befehlstabelle.set('modui', CpuBefehle.modu + 300)
    this.befehlstabelle.set('mulhi', CpuBefehle.mulh + 300)
    this.befehlstabelle.set('mulhui', CpuBefehle.mulhu + 300)
    this.befehlstabelle.set('andi', CpuBefehle.and + 300)
    this.befehlstabelle.set('ori', CpuBefehle.or + 300)
    this.befehlstabelle.set('xori', CpuBefehle.xor + 300)
    this.befehlstabelle.set('shli', CpuBefehle.shl + 300)
    this.befehlstabelle.set('shri', CpuBefehle.shr + 300)
    this.befehlstabelle.set('shrai', CpuBefehle.shra + 300)
    this.befehlstabelle.set('loadi', CpuBefehle.load + 300)
    this.befehlstabelle.set('word', -256)
    this.befehlstabelle.set('call', CpuBefehle.jsr)
    this.befehlstabelle.set('return', CpuBefehle.rts)

    this.reversetabelle.set(CpuBefehle.noop, 'NOOP')
    this.reversetabelle.set(CpuBefehle.halt, 'HALT')
    this.reversetabelle.set(CpuBefehle.reset, 'RESET')
    this.reversetabelle.set(CpuBefehle.push, 'PUSH')
    this.reversetabelle.set(CpuBefehle.pop, 'POP')
    this.reversetabelle.set(CpuBefehle.rsv, 'RSV')
    this.reversetabelle.set(CpuBefehle.rel, 'REL')
    this.reversetabelle.set(CpuBefehle.jsr, 'JSR')
    this.reversetabelle.set(CpuBefehle.rts, 'RTS')
    this.reversetabelle.set(CpuBefehle.not, 'NOT')
    this.reversetabelle.set(CpuBefehle.add, 'ADD')
    this.reversetabelle.set(CpuBefehle.sub, 'SUB')
    this.reversetabelle.set(CpuBefehle.mul, 'MUL')
    this.reversetabelle.set(CpuBefehle.div, 'DIV')
    this.reversetabelle.set(CpuBefehle.mod, 'MOD')
    this.reversetabelle.set(CpuBefehle.cmp, 'CMP')
    this.reversetabelle.set(CpuBefehle.divu, 'DIVU')
    this.reversetabelle.set(CpuBefehle.modu, 'MODU')
    this.reversetabelle.set(CpuBefehle.mulh, 'MULH')
    this.reversetabelle.set(CpuBefehle.mulhu, 'MULHU')
    this.reversetabelle.set(CpuBefehle.and, 'AND')
    this.reversetabelle.set(CpuBefehle.or, 'OR')
    this.reversetabelle.set(CpuBefehle.xor, 'XOR')
    this.reversetabelle.set(CpuBefehle.shl, 'SHL')
    this.reversetabelle.set(CpuBefehle.shr, 'SHR')
    this.reversetabelle.set(CpuBefehle.shra, 'SHRA')
    this.reversetabelle.set(CpuBefehle.load, 'LOAD')
    this.reversetabelle.set(CpuBefehle.loadc, 'LOADC')
    this.reversetabelle.set(CpuBefehle.store, 'STORE')
    this.reversetabelle.set(CpuBefehle.jgt, 'JMPP')
    this.reversetabelle.set(CpuBefehle.jge, 'JMPNN')
    this.reversetabelle.set(CpuBefehle.jlt, 'JMPN')
    this.reversetabelle.set(CpuBefehle.jle, 'JMPNP')
    this.reversetabelle.set(CpuBefehle.jeq, 'JMPZ')
    this.reversetabelle.set(CpuBefehle.jne, 'JMPNZ')
    this.reversetabelle.set(CpuBefehle.jmp, 'JMP')
    this.reversetabelle.set(CpuBefehle.jov, 'JMPV')
    this.reversetabelle.set(CpuBefehle.joc, 'JMPC')
    this.reversetabelle.set(CpuBefehle.jhi, 'JHI')
    this.reversetabelle.set(CpuBefehle.jhs, 'JHS')
    this.reversetabelle.set(CpuBefehle.jlo, 'JLO')
    this.reversetabelle.set(CpuBefehle.jls, 'JLS')
  }

  /**
   * Reports whether a mnemonic is recognized by the assembler.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L201|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L255|Original Javascript source code}
   */
  BezeichnerTesten(name: string): boolean {
    return this.befehlstabelle.has(name)
  }

  /**
   * Returns the opcode associated with a mnemonic, if it is known.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L205|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L259|Original Javascript source code}
   */
  OpcodeGeben(name: string): number | undefined {
    return this.befehlstabelle.get(name)
  }

  /**
   * Returns the canonical display mnemonic for an opcode.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L209|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L263|Original Javascript source code}
   */
  MnemonicGeben(op: number): string {
    if (op == -1) {
      return ''
    } else {
      return this.reversetabelle.get(op) ?? '---'
    }
  }
}
/**
 * Shared assembler mnemonic lookup.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L10|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L273|Original Javascript source code}
 */
export const assemblerbefehle = new AssemblerBefehle()
