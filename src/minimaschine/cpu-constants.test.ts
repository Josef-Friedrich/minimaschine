import { describe, expect, it } from 'vitest'

import {
  assemblerInstructions,
  AssemblerInstructions,
  addressingModes,
  instructions,
  documentedAssemblyInstructions,
  instructionGroups
} from './cpu-constants.js'

describe('documented assembly instructions', (): void => {
  const expectedGroups = {
    memory: ['load', 'loadi', 'store'],
    arithmetic: [
      'add',
      'sub',
      'mul',
      'div',
      'mod',
      'divu',
      'modu',
      'mulh',
      'mulhu',
      'cmp',
      'addi',
      'subi',
      'muli',
      'divi',
      'modi',
      'divui',
      'modui',
      'mulhi',
      'mulhui',
      'cmpi'
    ],
    bitManipulation: [
      'and',
      'or',
      'xor',
      'not',
      'shl',
      'shr',
      'shra',
      'andi',
      'ori',
      'xori',
      'shli',
      'shri',
      'shrai'
    ],
    jumps: [
      'jmpp',
      'jmpnn',
      'jmpn',
      'jmpnp',
      'jmpz',
      'jmpnz',
      'jmpv',
      'jmpc',
      'jmp'
    ],
    alternativeJumps: ['jgt', 'jge', 'jlt', 'jle', 'jeq', 'jne', 'jov', 'joc'],
    unsignedJumps: ['jhi', 'jhs', 'jlo', 'jls'],
    miscellaneous: ['halt', 'hold', 'reset', 'noop', 'loadc'],
    stackPointer: ['jsr', 'rts', 'push', 'pop', 'rsv', 'rel', 'call', 'return'],
    storage: ['word']
  }

  it('covers exactly the documented mnemonics in their table groups', (): void => {
    expect(Object.keys(instructionGroups).sort()).toEqual(
      Object.keys(expectedGroups).sort()
    )
    const expectedNames = Object.values(expectedGroups).flat()
    expect(Object.keys(documentedAssemblyInstructions).sort()).toEqual(
      expectedNames.sort()
    )

    for (const [group, names] of Object.entries(expectedGroups)) {
      for (const name of names) {
        expect(documentedAssemblyInstructions[name].group).toBe(group)
      }
    }
  })

  it('provides bilingual descriptions and consistent names for supported mnemonics', (): void => {
    for (const group of Object.values(instructionGroups)) {
      expect(group.name.trim()).not.toBe('')
      expect(group.nameDe.trim()).not.toBe('')
    }
    for (const [key, instruction] of Object.entries(
      documentedAssemblyInstructions
    )) {
      expect(instruction.name).toBe(key.toUpperCase())
      expect(assemblerInstructions.hasMnemonic(instruction.name)).toBe(true)
      expect(instruction.description.trim()).not.toBe('')
      expect(instruction.descriptionDe.trim()).not.toBe('')
      expect(instruction.operandDe).toBe(
        instruction.operand === 'address'
          ? 'adresse'
          : instruction.operand === 'number'
            ? 'zahl'
            : undefined
      )
    }
  })

  it.each([
    ['load', 'address'],
    ['loadi', 'number'],
    ['add', 'address'],
    ['addi', 'number'],
    ['not', undefined],
    ['shra', 'address'],
    ['shrai', 'number'],
    ['jmpp', 'address'],
    ['jgt', 'address'],
    ['jhi', 'address'],
    ['halt', undefined],
    ['hold', undefined],
    ['loadc', undefined],
    ['jsr', 'address'],
    ['call', 'address'],
    ['rsv', 'number'],
    ['rel', 'number'],
    ['rts', undefined],
    ['return', undefined],
    ['push', undefined],
    ['pop', undefined],
    ['word', 'number']
  ])('documents the operand for %s', (name, operand): void => {
    expect(documentedAssemblyInstructions[name].operand).toBe(operand)
  })

  it('documents immediate stack allocation syntax', (): void => {
    expect(documentedAssemblyInstructions.rsv.description).toContain('RSV $1')
    expect(documentedAssemblyInstructions.rel.descriptionDe).toContain('REL $1')
  })
})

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
