import { describe, expect, it } from 'vitest'

import {
  assemblerInstructions,
  AssemblerInstructions,
  CpuAddressingModes,
  CpuInstructions
} from './cpu-konstanten.js'

describe('CpuInstructions', (): void => {
  it('exposes representative instruction opcode values', (): void => {
    expect(CpuInstructions.noop).toBe(0)
    expect(CpuInstructions.load).toBe(20)
    expect(CpuInstructions.jmp).toBe(36)
    expect(CpuInstructions.and).toBe(50)
    expect(CpuInstructions.halt).toBe(99)
    expect(CpuInstructions.ill).toBe(-1)
  })
})

describe('CpuAddressingModes', (): void => {
  it('exposes the addressing mode encodings', (): void => {
    expect(CpuAddressingModes).toEqual({
      none: 0,
      absolute: 1,
      immediate: 2,
      indirect: 3,
      offset: 4,
      offsetIndirect: 5,
      offsetImmediate: 6
    })
  })
})

describe('AssemblerInstructions', (): void => {
  it('recognizes uppercase and lowercase mnemonics', (): void => {
    const mnemonics = new AssemblerInstructions()

    expect(mnemonics.hasMnemonic('LOAD')).toBe(true)
    expect(mnemonics.hasMnemonic('load')).toBe(true)
    expect(mnemonics.hasMnemonic('QUATSCH')).toBe(false)
  })

  it.each([
    ['NOOP', 0],
    ['HALT', 99],
    ['HOLD', 99],
    ['LOAD', 20],
    ['JMP', 36],
    ['ADDI', 310],
    ['LOADI', 320],
    ['WORD', -256],
    ['CALL', 5],
    ['RETURN', 6]
  ])('maps %s to opcode %i', (name, expected): void => {
    const mnemonics = new AssemblerInstructions()

    expect(mnemonics.getOpcode(name)).toBe(expected)
  })

  it('maps conditional-jump aliases to their opcodes', (): void => {
    const mnemonics = new AssemblerInstructions()

    expect(mnemonics.getOpcode('JMPP')).toBe(CpuInstructions.jgt)
    expect(mnemonics.getOpcode('JMPNN')).toBe(CpuInstructions.jge)
    expect(mnemonics.getOpcode('JMPZ')).toBe(CpuInstructions.jeq)
    expect(mnemonics.getOpcode('JMPC')).toBe(CpuInstructions.joc)
  })

  it('returns canonical display mnemonics for opcodes', (): void => {
    const mnemonics = new AssemblerInstructions()

    expect(mnemonics.getMnemonic(CpuInstructions.noop)).toBe('NOOP')
    expect(mnemonics.getMnemonic(CpuInstructions.load)).toBe('LOAD')
    expect(mnemonics.getMnemonic(CpuInstructions.jgt)).toBe('JMPP')
    expect(mnemonics.getMnemonic(CpuInstructions.jeq)).toBe('JMPZ')
  })

  it('handles invalid and unknown opcodes when producing display mnemonics', (): void => {
    const mnemonics = new AssemblerInstructions()

    expect(mnemonics.getMnemonic(-1)).toBe('')
    expect(mnemonics.getMnemonic(12345)).toBe('---')
  })
})

describe('assemblerInstructions', (): void => {
  it('provides the shared assembler mnemonic lookup', (): void => {
    expect(assemblerInstructions).toBeInstanceOf(AssemblerInstructions)
    expect(assemblerInstructions.getOpcode('HALT')).toBe(CpuInstructions.halt)
  })
})
