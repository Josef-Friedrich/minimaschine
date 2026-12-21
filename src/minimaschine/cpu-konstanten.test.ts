import { describe, expect, it } from 'vitest'

import {
  assemblerbefehle,
  AssemblerBefehle,
  CpuAdrArten,
  CpuBefehle
} from './cpu-konstanten.js'

describe('CpuBefehle', (): void => {
  it('exposes representative instruction opcode values', (): void => {
    expect(CpuBefehle.noop).toBe(0)
    expect(CpuBefehle.load).toBe(20)
    expect(CpuBefehle.jmp).toBe(36)
    expect(CpuBefehle.and).toBe(50)
    expect(CpuBefehle.halt).toBe(99)
    expect(CpuBefehle.ill).toBe(-1)
  })
})

describe('CpuAdrArten', (): void => {
  it('exposes the addressing mode encodings', (): void => {
    expect(CpuAdrArten).toEqual({
      keineadr: 0,
      absadr: 1,
      immedadr: 2,
      indadr: 3,
      offsetadr: 4,
      offsetindadr: 5,
      offsetimmedadr: 6
    })
  })
})

describe('AssemblerBefehle', (): void => {
  it('recognizes uppercase and lowercase mnemonics', (): void => {
    const mnemonics = new AssemblerBefehle()

    expect(mnemonics.BezeichnerTesten('LOAD')).toBe(true)
    expect(mnemonics.BezeichnerTesten('load')).toBe(true)
    expect(mnemonics.BezeichnerTesten('QUATSCH')).toBe(false)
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
    const mnemonics = new AssemblerBefehle()

    expect(mnemonics.OpcodeGeben(name)).toBe(expected)
  })

  it('maps conditional-jump aliases to their opcodes', (): void => {
    const mnemonics = new AssemblerBefehle()

    expect(mnemonics.OpcodeGeben('JMPP')).toBe(CpuBefehle.jgt)
    expect(mnemonics.OpcodeGeben('JMPNN')).toBe(CpuBefehle.jge)
    expect(mnemonics.OpcodeGeben('JMPZ')).toBe(CpuBefehle.jeq)
    expect(mnemonics.OpcodeGeben('JMPC')).toBe(CpuBefehle.joc)
  })

  it('returns canonical display mnemonics for opcodes', (): void => {
    const mnemonics = new AssemblerBefehle()

    expect(mnemonics.MnemonicGeben(CpuBefehle.noop)).toBe('NOOP')
    expect(mnemonics.MnemonicGeben(CpuBefehle.load)).toBe('LOAD')
    expect(mnemonics.MnemonicGeben(CpuBefehle.jgt)).toBe('JMPP')
    expect(mnemonics.MnemonicGeben(CpuBefehle.jeq)).toBe('JMPZ')
  })

  it('handles invalid and unknown opcodes when producing display mnemonics', (): void => {
    const mnemonics = new AssemblerBefehle()

    expect(mnemonics.MnemonicGeben(-1)).toBe('')
    expect(mnemonics.MnemonicGeben(12345)).toBe('---')
  })
})

describe('assemblerbefehle', (): void => {
  it('provides the shared assembler mnemonic lookup', (): void => {
    expect(assemblerbefehle).toBeInstanceOf(AssemblerBefehle)
    expect(assemblerbefehle.OpcodeGeben('HALT')).toBe(CpuBefehle.halt)
  })
})
