/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuKonstanten.js
 */

/**
 * Numeric opcode values used by the Minimaschine instruction set.
 */
export const CpuBefehle: Record<string, number> = {}
CpuBefehle.noop = 0
CpuBefehle.reset = 1
CpuBefehle.jsr = 5
CpuBefehle.rts = 6
CpuBefehle.rsv = 7
CpuBefehle.rel = 8
CpuBefehle.add = 10
CpuBefehle.sub = 11
CpuBefehle.mul = 12
CpuBefehle.div = 13
CpuBefehle.mod = 14
CpuBefehle.cmp = 15
CpuBefehle.divu = 16
CpuBefehle.modu = 17
CpuBefehle.mulh = 18
CpuBefehle.mulhu = 19
CpuBefehle.load = 20
CpuBefehle.store = 21
CpuBefehle.loadc = 22
CpuBefehle.push = 25
CpuBefehle.pop = 26
CpuBefehle.jgt = 30
CpuBefehle.jge = 31
CpuBefehle.jlt = 32
CpuBefehle.jle = 33
CpuBefehle.jeq = 34
CpuBefehle.jne = 35
CpuBefehle.jmp = 36
CpuBefehle.jov = 37
CpuBefehle.joc = 38
CpuBefehle.jhi = 40
CpuBefehle.jhs = 41
CpuBefehle.jlo = 42
CpuBefehle.jls = 43
CpuBefehle.and = 50
CpuBefehle.or = 51
CpuBefehle.xor = 52
CpuBefehle.shl = 53
CpuBefehle.shr = 54
CpuBefehle.shra = 55
CpuBefehle.not = 56
CpuBefehle.halt = 99
CpuBefehle.ill = -1

/**
 * Encoded addressing mode values stored alongside instruction opcodes.
 */
export const CpuAdrArten: Record<string, number> = {}
CpuAdrArten.keineadr = 0
CpuAdrArten.absadr = 1
CpuAdrArten.immedadr = 2
CpuAdrArten.indadr = 3
CpuAdrArten.offsetadr = 4
CpuAdrArten.offsetindadr = 5
CpuAdrArten.offsetimmedadr = 6

/**
 * Maps assembler mnemonics to opcodes and opcodes back to display mnemonics.
 */
export class AssemblerBefehle {
  declare befehlstabelle: Map<string, number>
  declare reversetabelle: Map<number, string>
  /**
   * Builds the instruction lookup tables, including supported aliases.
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
   */
  BezeichnerTesten(name: string): boolean {
    return this.befehlstabelle.has(name)
  }

  /**
   * Returns the opcode associated with a mnemonic, if it is known.
   */
  OpcodeGeben(name: string): number | undefined {
    return this.befehlstabelle.get(name)
  }

  /**
   * Returns the canonical display mnemonic for an opcode.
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
 */
export const assemblerbefehle = new AssemblerBefehle()
