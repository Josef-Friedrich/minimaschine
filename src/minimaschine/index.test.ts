import { beforeEach, describe, expect, it, test } from 'vitest'

import { MiniMaschine } from './index.js'

describe('class: MiniMaschine', (): void => {
  let machine: MiniMaschine

  beforeEach((): void => {
    machine = new MiniMaschine()
  })

  test('extended is initially disabled and can be enabled', (): void => {
    expect(machine.extended).toBe(false)

    machine.extended = true

    expect(machine.extended).toBe(true)
  })

  test('accumulator reports the current accumulator value', (): void => {
    expect(machine.accumulator).toBe(0)

    machine.run('LOADI 42\nHALT')

    expect(machine.accumulator).toBe(42)
  })

  test('Z reports whether the accumulator is zero', (): void => {
    expect(machine.Z).toBe(false)

    machine.run('LOADI 0\nHALT')

    expect(machine.Z).toBe(true)
  })

  test('N reports whether the accumulator is negative', (): void => {
    expect(machine.N).toBe(false)

    machine.run('LOADI -1\nHALT')

    expect(machine.N).toBe(true)
  })

  test('V reports whether arithmetic overflow occurred', (): void => {
    expect(machine.V).toBe(false)

    machine.run('LOADI 32767\nADDI 1\nHALT')

    expect(machine.V).toBe(true)
  })

  test('C reports whether arithmetic carry occurred', (): void => {
    expect(machine.C).toBe(false)

    machine.run('LOADI -32768\nSHLI 1\nHALT')

    expect(machine.C).toBe(true)
  })

  test('set and getSigned store and read signed memory values', (): void => {
    machine.set(-1, -32768)

    expect(machine.getSigned(-1)).toBe(-32768)
  })

  test('set and getUnsigned store and read unsigned memory values', (): void => {
    machine.set(65535, 65535)

    expect(machine.getUnsigned(-1)).toBe(65535)
  })

  test('assemble parses source and resets the CPU after success', (): void => {
    machine.assemble('LOADI 42\nHALT')
    machine.run()

    expect(machine.accumulator).toBe(42)
  })

  test('assemble can preserve existing memory when clear is false', (): void => {
    machine.set(100, 42)

    machine.assemble('HALT', false)

    expect(machine.getSigned(100)).toBe(42)
  })

  test('translate converts Pseudocode by default', (): void => {
    const assembly = machine.translate(
      'programm Zuweisung\nvar a: GANZZAHL\na = 7\nendeprogramm\n'
    )

    expect(assembly).toContain('LOADI\t7')
    expect(assembly).toContain('STORE\ta')
  })

  test('translate converts Minisprache when requested', (): void => {
    const assembly = machine.translate(
      'PROGRAM Demo; VAR a; BEGIN a := 1; END Demo.',
      'minilanguage'
    )

    expect(assembly).toContain('LOADI\t1')
    expect(assembly).toContain('STORE\ta')
  })

  test('translateAndAssemble translates and assembles source', (): void => {
    machine.translateAndAssemble(
      'programm Zuweisung\nvar a: GANZZAHL\na = 7\nendeprogramm\n'
    )
    machine.run()

    expect(machine.accumulator).toBe(7)
  })

  test('run executes source supplied directly', (): void => {
    machine.run('LOADI 42\nHALT')

    expect(machine.accumulator).toBe(42)
  })

  test('run executes previously assembled source without source text', (): void => {
    machine.assemble('LOADI 42\nHALT')

    machine.run()

    expect(machine.accumulator).toBe(42)
  })

  test('reset restores CPU state', (): void => {
    machine.run('LOADI -1\nHALT')
    expect(machine.accumulator).toBe(-1)
    expect(machine.N).toBe(true)

    machine.reset()

    expect(machine.accumulator).toBe(0)
    expect(machine.N).toBe(false)
  })

  it('getter: accumulator', (): void => {
    // LOADI writes 42 to the accumulator, then HALT stops execution.
    machine.run('LOADI 42\nHALT')
    expect(machine.accumulator).toBe(42)
  })

  it('reads signed and unsigned memory words', (): void => {
    // Store 65535 as the unsigned representation of -1.
    machine.set(10, 65535)

    // The same memory word is read as -1 signed and 65535 unsigned.
    expect(machine.getSigned(10)).toBe(-1)
    expect(machine.getUnsigned(10)).toBe(65535)
  })
})

describe('Test each assembly instructions', () => {
  let machine: MiniMaschine

  beforeEach(() => {
    machine = new MiniMaschine()
    // Enable the extended instruction set for the unsigned and upper-product operations.
    machine.extended = true
    // Reset registers and execution state before every instruction test.
    machine.reset()
  })

  test('LOAD', () => {
    // Store 42 at address 100, then LOAD copies it into the accumulator.
    machine.assemble('LOAD 100\nHOLD')
    machine.set(100, 42)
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
    expect(machine.getSigned(100)).toBe(42)
  })

  test('ADD', () => {
    // 23 plus the value 19 at address 100 produces 42.
    machine.assemble('LOADI 23\nADD 100\nHOLD')
    machine.set(100, 19)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('SUB', () => {
    // Subtracting -19 from 23 produces 42.
    machine.assemble('LOADI 23\nSUB 100\nHOLD')
    machine.set(100, -19)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('MUL', () => {
    // Multiplying 21 by the value 2 at address 100 produces 42.
    machine.assemble('LOADI 21\nMUL 100\nHOLD')
    machine.set(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('DIV', () => {
    // Signed division of 84 by 2 produces 42.
    machine.assemble('LOADI 84\nDIV 100\nHOLD')
    machine.set(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('MOD', () => {
    // 42 modulo 100 leaves 42 as the remainder.
    machine.assemble('LOADI 42\nMOD 100\nHOLD')
    machine.set(100, 100)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('DIVU', () => {
    // 65534 / 2 = 32767 when both operands are treated as unsigned.
    machine.assemble('LOADI -2\nDIVU 100\nHOLD')
    machine.set(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(32767)
  })

  test('MODU', () => {
    // 65535 modulo 100 = 35 in unsigned arithmetic.
    machine.assemble('LOADI -1\nMODU 100\nHOLD')
    machine.set(100, 100)
    machine.run()
    expect(machine.accumulator).toBe(35)
  })

  test('MULH', () => {
    // 256 * 256 = 65536, whose upper 16 bits are 1.
    machine.assemble('LOADI 256\nMULH 100\nHOLD')
    machine.set(100, 256)
    machine.run()
    expect(machine.accumulator).toBe(1)
  })

  test('MULHU', () => {
    // 65535 * 65535 = 4294836225; shifting right by 16 gives 65534 (-2 as signed).
    machine.assemble('LOADI -1\nMULHU 100\nHOLD')
    machine.set(100, -1)
    machine.run()
    expect(machine.accumulator).toBe(-2)
  })
})
