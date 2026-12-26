import { beforeEach, describe, expect, test } from 'vitest'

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

  test('progamCounter reports the current program counter value', (): void => {
    expect(machine.progamCounter).toBe(0)

    machine.run('LOADI 42\nHALT')

    expect(machine.progamCounter).toBe(4)
  })

  test('stackPointer initially points below memory', (): void => {
    expect(machine.stackPointer).toBe(-2)

    machine.reset()
    expect(machine.stackPointer).toBe(-2)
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

  test('set writes signed boundary values to memory', (): void => {
    machine.set(-1, -32768)

    expect(machine.getSigned(-1)).toBe(-32768)
  })

  test('set writes unsigned boundary values to memory', (): void => {
    machine.set(65535, 65535)

    expect(machine.getUnsigned(-1)).toBe(65535)
  })

  test('getSigned reads negative and positive signed memory values', (): void => {
    machine.set(10, -32768)
    machine.set(11, 32767)

    expect(machine.getSigned(10)).toBe(-32768)
    expect(machine.getSigned(11)).toBe(32767)
  })

  test('getUnsigned reads the unsigned representation of memory values', (): void => {
    machine.set(10, -1)
    machine.set(11, 32768)

    expect(machine.getUnsigned(10)).toBe(65535)
    expect(machine.getUnsigned(11)).toBe(32768)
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

  test('translate enables extended syntax when extended is true', (): void => {
    machine.extended = true

    const assembly = machine.translate(
      'PROGRAM Demo; VAR a; PROCEDURE Inc(x); BEGIN a := x + 1; END Inc; BEGIN Inc(a); END Demo.',
      'minilanguage'
    )

    expect(assembly).toContain('LOAD\t1(SP)')
    expect(assembly).toContain('JSR\tInc')
    expect(assembly).toContain('REL\t$1')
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

  test('CMP', () => {
    // Compare 42 with 43 in memory; CMP updates flags but preserves the accumulator.
    machine.assemble('LOADI 42\nCMP 100\nHOLD')
    machine.set(100, 43)
    machine.run()

    expect(machine.accumulator).toBe(42)
    expect(machine.Z).toBe(false)
    expect(machine.N).toBe(true)
  })

  test('ADDI', () => {
    // Add immediate 19 to 23 to produce 42.
    machine.run('LOADI 23\nADDI 19\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('SUBI', () => {
    // Subtract immediate 19 from 61 to produce 42.
    machine.run('LOADI 61\nSUBI 19\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('MULI', () => {
    // Multiply 21 by immediate 2 to produce 42.
    machine.run('LOADI 21\nMULI 2\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('DIVI', () => {
    // Divide 84 by immediate 2 to produce 42.
    machine.run('LOADI 84\nDIVI 2\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('MODI', () => {
    // 142 divided by 100 leaves a remainder of 42.
    machine.run('LOADI 142\nMODI 100\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('DIVUI', () => {
    // Interpret -2 as unsigned 65534, then divide by 2.
    machine.run('LOADI -2\nDIVUI 2\nHOLD')

    expect(machine.accumulator).toBe(32767)
  })

  test('MODUI', () => {
    // Interpret -1 as unsigned 65535; its remainder when divided by 100 is 35.
    machine.run('LOADI -1\nMODUI 100\nHOLD')

    expect(machine.accumulator).toBe(35)
  })

  test('MULHI', () => {
    // The upper 16 bits of 256 * 256 (65536) are 1.
    machine.run('LOADI 256\nMULHI 256\nHOLD')

    expect(machine.accumulator).toBe(1)
  })

  test('CMPI', () => {
    // Equal operands set the zero flag without changing the accumulator.
    machine.run('LOADI 42\nCMPI 42\nHOLD')

    expect(machine.accumulator).toBe(42)
    expect(machine.Z).toBe(true)
    expect(machine.N).toBe(false)
  })

  test('AND', () => {
    // Combine 6 and the memory value 3 bitwise: 110 & 011 is 010.
    machine.assemble('LOADI 6\nAND 100\nHOLD')
    machine.set(100, 3)
    machine.run()

    expect(machine.accumulator).toBe(2)
  })

  test('OR', () => {
    // Combine 6 and the memory value 3 bitwise: 110 | 011 is 111.
    machine.assemble('LOADI 6\nOR 100\nHOLD')
    machine.set(100, 3)
    machine.run()

    expect(machine.accumulator).toBe(7)
  })

  test('XOR', () => {
    // Combine 6 and the memory value 3 bitwise: 110 ^ 011 is 101.
    machine.assemble('LOADI 6\nXOR 100\nHOLD')
    machine.set(100, 3)
    machine.run()

    expect(machine.accumulator).toBe(5)
  })

  test('NOT', () => {
    // Invert all 16 bits of zero to produce signed -1.
    machine.run('LOADI 0\nNOT\nHOLD')

    expect(machine.accumulator).toBe(-1)
  })

  test('SHL', () => {
    // Shift 3 left by the count stored at address 100 (2 places).
    machine.assemble('LOADI 3\nSHL 100\nHOLD')
    machine.set(100, 2)
    machine.run()

    expect(machine.accumulator).toBe(12)
  })

  test('SHR', () => {
    // Shift unsigned 16-bit -8 (65528) right once to produce 32764.
    machine.assemble('LOADI -8\nSHR 100\nHOLD')
    machine.set(100, 1)
    machine.run()

    expect(machine.accumulator).toBe(32764)
  })

  test('SHRA', () => {
    // Arithmetic right shift preserves the sign of -8.
    machine.assemble('LOADI -8\nSHRA 100\nHOLD')
    machine.set(100, 1)
    machine.run()

    expect(machine.accumulator).toBe(-4)
  })

  test('ANDI', () => {
    // Combine 6 and immediate 3 bitwise: 110 & 011 is 010.
    machine.run('LOADI 6\nANDI 3\nHOLD')

    expect(machine.accumulator).toBe(2)
  })

  test('ORI', () => {
    // Combine 6 and immediate 3 bitwise: 110 | 011 is 111.
    machine.run('LOADI 6\nORI 3\nHOLD')

    expect(machine.accumulator).toBe(7)
  })

  test('XORI', () => {
    // Combine 6 and immediate 3 bitwise: 110 ^ 011 is 101.
    machine.run('LOADI 6\nXORI 3\nHOLD')

    expect(machine.accumulator).toBe(5)
  })

  test('SHLI', () => {
    // Shift 3 left by the immediate count 2.
    machine.run('LOADI 3\nSHLI 2\nHOLD')

    expect(machine.accumulator).toBe(12)
  })

  test('SHRI', () => {
    // Shift unsigned 16-bit -8 (65528) right once to produce 32764.
    machine.run('LOADI -8\nSHRI 1\nHOLD')

    expect(machine.accumulator).toBe(32764)
  })

  test('SHRAI', () => {
    // Arithmetic right shift preserves the sign of -8.
    machine.run('LOADI -8\nSHRAI 1\nHOLD')

    expect(machine.accumulator).toBe(-4)
  })
})
