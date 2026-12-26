import { beforeEach, describe, expect, it, test } from 'vitest'

import { MiniMaschine } from './index.js'

describe('class: MiniMaschine', (): void => {
  it('getter: accumulator', (): void => {
    const machine = new MiniMaschine()

    // LOADI writes 42 to the accumulator, then HALT stops execution.
    machine.run('LOADI 42\nHALT')
    expect(machine.accumulator).toBe(42)
  })

  it('reads signed and unsigned memory words', (): void => {
    const machine = new MiniMaschine()

    // Store 65535 as the unsigned representation of -1.
    machine.setMemoryWord(10, 65535)

    // The same memory word is read as -1 signed and 65535 unsigned.
    expect(machine.getSignedMemoryWord(10)).toBe(-1)
    expect(machine.getUnsignedMemoryWord(10)).toBe(65535)
  })
})

describe('Test each assembly instructions', () => {
  const machine = new MiniMaschine()
  // Enable the extended instruction set for the unsigned and upper-product operations.
  machine.extended = true

  beforeEach(() => {
    // Reset registers and execution state before every instruction test.
    machine.reset()
  })

  test('LOAD', () => {
    // Store 42 at address 100, then LOAD copies it into the accumulator.
    machine.assemble('LOAD 100\nHOLD')
    machine.setMemoryWord(100, 42)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('LOADI', () => {
    // LOADI places the immediate value 42 directly in the accumulator.
    machine.run('LOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('STORE', () => {
    // LOADI sets the accumulator to 42, and STORE writes it to address 100.
    machine.run('LOADI 42\nSTORE 100\nHOLD')
    expect(machine.getSignedMemoryWord(100)).toBe(42)
  })

  test('ADD', () => {
    // 23 plus the value 19 at address 100 produces 42.
    machine.assemble('LOADI 23\nADD 100\nHOLD')
    machine.setMemoryWord(100, 19)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('SUB', () => {
    // Subtracting -19 from 23 produces 42.
    machine.assemble('LOADI 23\nSUB 100\nHOLD')
    machine.setMemoryWord(100, -19)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('MUL', () => {
    // Multiplying 21 by the value 2 at address 100 produces 42.
    machine.assemble('LOADI 21\nMUL 100\nHOLD')
    machine.setMemoryWord(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('DIV', () => {
    // Signed division of 84 by 2 produces 42.
    machine.assemble('LOADI 84\nDIV 100\nHOLD')
    machine.setMemoryWord(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('MOD', () => {
    // 42 modulo 100 leaves 42 as the remainder.
    machine.assemble('LOADI 42\nMOD 100\nHOLD')
    machine.setMemoryWord(100, 100)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('DIVU', () => {
    // 65534 / 2 = 32767 when both operands are treated as unsigned.
    machine.assemble('LOADI -2\nDIVU 100\nHOLD')
    machine.setMemoryWord(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(32767)
  })

  test('MODU', () => {
    // 65535 modulo 100 = 35 in unsigned arithmetic.
    machine.assemble('LOADI -1\nMODU 100\nHOLD')
    machine.setMemoryWord(100, 100)
    machine.run()
    expect(machine.accumulator).toBe(35)
  })

  test('MULH', () => {
    // 256 * 256 = 65536, whose upper 16 bits are 1.
    machine.assemble('LOADI 256\nMULH 100\nHOLD')
    machine.setMemoryWord(100, 256)
    machine.run()
    expect(machine.accumulator).toBe(1)
  })

  test('MULHU', () => {
    // 65535 * 65535 = 4294836225; shifting right by 16 gives 65534 (-2 as signed).
    machine.assemble('LOADI -1\nMULHU 100\nHOLD')
    machine.setMemoryWord(100, -1)
    machine.run()
    expect(machine.accumulator).toBe(-2)
  })
})
