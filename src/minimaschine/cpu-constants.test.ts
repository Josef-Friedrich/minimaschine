import { describe, expect, it } from 'vitest'

import {
  assemblerInstructions,
  AssemblerInstructions,
  addressingModes,
  instructions
} from './cpu-constants.js'

describe('CpuInstructions', (): void => {
  it('exposes representative instruction opcode values', (): void => {
    expect(instructions.noop).toBe(0)
    expect(instructions.load).toBe(20)
    expect(instructions.jmp).toBe(36)
    expect(instructions.and).toBe(50)
    expect(instructions.halt).toBe(99)
    expect(instructions.ill).toBe(-1)
  })
})

describe('CpuAddressingModes', (): void => {
  it('exposes the addressing mode encodings', (): void => {
    expect(addressingModes).toEqual({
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

    expect(mnemonics.getOpcode('JMPP')).toBe(instructions.jgt)
    expect(mnemonics.getOpcode('JMPNN')).toBe(instructions.jge)
    expect(mnemonics.getOpcode('JMPZ')).toBe(instructions.jeq)
    expect(mnemonics.getOpcode('JMPC')).toBe(instructions.joc)
  })

  it('returns canonical display mnemonics for opcodes', (): void => {
    const mnemonics = new AssemblerInstructions()

    expect(mnemonics.getMnemonic(instructions.noop)).toBe('NOOP')
    expect(mnemonics.getMnemonic(instructions.load)).toBe('LOAD')
    expect(mnemonics.getMnemonic(instructions.jgt)).toBe('JMPP')
    expect(mnemonics.getMnemonic(instructions.jeq)).toBe('JMPZ')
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
    expect(assemblerInstructions.getOpcode('HALT')).toBe(instructions.halt)
  })
})
