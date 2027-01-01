import { describe, expect, it } from 'vitest'

import {
  addressingModes,
  documentedAssemblyInstructions,
  getMnemonic,
  getOpcode,
  hasMnemonic,
  instructionGroups
} from './assembly-instructions.js'
import { machineInstructions, illegalOpcode } from './machine-instructions.js'

describe('documented assembly instructions', (): void => {
  const expectedGroups = {
    memory: ['LOAD', 'LOADI', 'STORE'],
    arithmetic: [
      'ADD',
      'SUB',
      'MUL',
      'DIV',
      'MOD',
      'DIVU',
      'MODU',
      'MULH',
      'MULHU',
      'CMP',
      'ADDI',
      'SUBI',
      'MULI',
      'DIVI',
      'MODI',
      'DIVUI',
      'MODUI',
      'MULHI',
      'MULHUI',
      'CMPI'
    ],
    bitManipulation: [
      'AND',
      'OR',
      'XOR',
      'NOT',
      'SHL',
      'SHR',
      'SHRA',
      'ANDI',
      'ORI',
      'XORI',
      'SHLI',
      'SHRI',
      'SHRAI'
    ],
    jumps: [
      'JMPP',
      'JMPNN',
      'JMPN',
      'JMPNP',
      'JMPZ',
      'JMPNZ',
      'JMPV',
      'JMPC',
      'JMP'
    ],
    alternativeJumps: ['JGT', 'JGE', 'JLT', 'JLE', 'JEQ', 'JNE', 'JOV', 'JOC'],
    unsignedJumps: ['JHI', 'JHS', 'JLO', 'JLS'],
    miscellaneous: ['HALT', 'HOLD', 'RESET', 'NOOP', 'LOADC'],
    stackPointer: ['JSR', 'RTS', 'PUSH', 'POP', 'RSV', 'REL', 'CALL', 'RETURN'],
    storage: ['WORD']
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
      expect(hasMnemonic(instruction.name)).toBe(true)
      expect(instruction.description.trim()).not.toBe('')
      expect(instruction.descriptionDe.trim()).not.toBe('')
    }
  })

  it.each([
    ['LOAD', 'ADDRESS'],
    ['LOADI', 'IMMEDIATE'],
    ['ADD', 'ADDRESS'],
    ['ADDI', 'IMMEDIATE'],
    ['NOT', 'NONE'],
    ['SHRA', 'ADDRESS'],
    ['SHRAI', 'IMMEDIATE'],
    ['JMPP', 'ADDRESS'],
    ['JGT', 'ADDRESS'],
    ['JHI', 'ADDRESS'],
    ['HALT', 'NONE'],
    ['HOLD', 'NONE'],
    ['LOADC', 'NONE'],
    ['JSR', 'ADDRESS'],
    ['CALL', 'ADDRESS'],
    ['RSV', 'IMMEDIATE'],
    ['REL', 'IMMEDIATE'],
    ['RTS', 'NONE'],
    ['RETURN', 'NONE'],
    ['PUSH', 'NONE'],
    ['POP', 'NONE'],
    ['WORD', 'IMMEDIATE']
  ])('documents the operand for %s', (name, operand): void => {
    expect(documentedAssemblyInstructions[name].operand).toBe(operand)
  })

  it('documents immediate stack allocation syntax', (): void => {
    expect(documentedAssemblyInstructions.RSV.description).toContain('RSV $1')
    expect(documentedAssemblyInstructions.REL.descriptionDe).toContain('REL $1')
  })

  it('maps assembly mnemonics to their machine instructions', (): void => {
    for (const instruction of Object.values(documentedAssemblyInstructions)) {
      expect(instruction.machineInstruction).toBeDefined()
      const machineOpcode =
        typeof instruction.machineInstruction === 'number'
          ? instruction.machineInstruction
          : machineInstructions[instruction.machineInstruction].opcode
      expect(getOpcode(instruction.name)).toBe(
        machineOpcode + (instruction.isImmediate ? 300 : 0)
      )
    }

    expect(documentedAssemblyInstructions.LOAD.machineInstruction).toBe('load')
    expect(documentedAssemblyInstructions.LOADI.machineInstruction).toBe('load')
    expect(documentedAssemblyInstructions.LOADI.isImmediate).toBe(true)
    expect(documentedAssemblyInstructions.ANDI.machineInstruction).toBe('and')
    expect(documentedAssemblyInstructions.ANDI.isImmediate).toBe(true)
    expect(documentedAssemblyInstructions.JHI.machineInstruction).toBe('jhi')
    expect(documentedAssemblyInstructions.JHI.isImmediate).toBeUndefined()
    expect(documentedAssemblyInstructions.HOLD.machineInstruction).toBe('halt')
    expect(documentedAssemblyInstructions.JMPP.machineInstruction).toBe('jgt')
    expect(documentedAssemblyInstructions.CALL.machineInstruction).toBe('jsr')
    expect(documentedAssemblyInstructions.WORD.machineInstruction).toBe(-256)
  })
})

describe('CpuInstructions', (): void => {
  it('exposes representative instruction opcode values', (): void => {
    expect(machineInstructions.noop.opcode).toBe(0)
    expect(machineInstructions.load.opcode).toBe(20)
    expect(machineInstructions.jmp.opcode).toBe(36)
    expect(machineInstructions.and.opcode).toBe(50)
    expect(machineInstructions.halt.opcode).toBe(99)
    expect(illegalOpcode).toBe(-1)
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

describe('assembly instruction lookups', (): void => {
  it('recognizes mnemonics regardless of case and rejects unknown names', (): void => {
    expect(hasMnemonic('LOAD')).toBe(true)
    expect(hasMnemonic('load')).toBe(true)
    expect(hasMnemonic('LoAd')).toBe(true)
    expect(hasMnemonic('QUATSCH')).toBe(false)
    expect(hasMnemonic('constructor')).toBe(false)
    expect(getOpcode('LoAd')).toBe(20)
    expect(getOpcode('QUATSCH')).toBeUndefined()
    expect(getOpcode('constructor')).toBeUndefined()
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
    expect(getOpcode(name)).toBe(expected)
    expect(getOpcode(name.toLowerCase())).toBe(expected)
  })

  it('maps conditional-jump aliases to their opcodes', (): void => {
    expect(getOpcode('JMPP')).toBe(machineInstructions.jgt.opcode)
    expect(getOpcode('JMPNN')).toBe(machineInstructions.jge.opcode)
    expect(getOpcode('JMPZ')).toBe(machineInstructions.jeq.opcode)
    expect(getOpcode('JMPC')).toBe(machineInstructions.joc.opcode)
  })

  it('returns canonical display mnemonics for opcodes', (): void => {
    expect(getMnemonic(machineInstructions.noop.opcode)).toBe('NOOP')
    expect(getMnemonic(machineInstructions.load.opcode)).toBe('LOAD')
    expect(getMnemonic(machineInstructions.halt.opcode)).toBe('HALT')
    expect(getMnemonic(machineInstructions.jsr.opcode)).toBe('JSR')
    expect(getMnemonic(machineInstructions.rts.opcode)).toBe('RTS')
  })

  it.each([
    ['jgt', 'JMPP'],
    ['jge', 'JMPNN'],
    ['jlt', 'JMPN'],
    ['jle', 'JMPNP'],
    ['jeq', 'JMPZ'],
    ['jne', 'JMPNZ'],
    ['jov', 'JMPV'],
    ['joc', 'JMPC']
  ] as const)(
    'uses the established display name for %s',
    (name, display): void => {
      expect(getMnemonic(machineInstructions[name].opcode)).toBe(display)
    }
  )

  it('handles invalid and unknown opcodes when producing display mnemonics', (): void => {
    expect(getMnemonic(-1)).toBe('')
    expect(getMnemonic(-256)).toBe('---')
    expect(getMnemonic(320)).toBe('---')
    expect(getMnemonic(12345)).toBe('---')
  })
})
