import { beforeEach, describe, expect, test } from 'vitest'

import { machineInstructions } from './machine-instructions.js'
import { Machine } from './machine.js'

describe('class: Machine', (): void => {
  let machine: Machine

  beforeEach((): void => {
    machine = new Machine()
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

  test('uses the machine error manager for assembly errors', (): void => {
    machine.assemble('QUATSCH')

    expect((): void => machine.errors.check('Assembler')).toThrow(
      /Assembler:\d+:\d+: Kein gültiger Befehl/
    )
  })

  test('steps one instruction and reports the current opcode', (): void => {
    machine.assemble('LOADI 42\nHALT')

    machine.step()

    expect(machine.accumulator).toBe(42)
    expect(machine.opcode).toBe(machineInstructions.load.opcode)
    expect(machine.executionTimeLimit).toBe(1)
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

  test('microStep', () => {
    machine.assemble('loadi 23\naddi 19\nstore 100\nhalt')

    const cpu = machine.cpu

    // loadi 23
    // fetch_operator
    expect(cpu.microStepState).toBe(1)
    expect(cpu.controlBusDisplay).toBe('')
    expect(cpu.lastAddressBusValue).toBeUndefined()

    expect(cpu.programAddresses).toEqual(['0', '1', '2', '3'])
    expect(cpu.programMemory).toEqual(['532', '23', '522', '19'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // fetch_operand
    expect(cpu.microStepState).toBe(2)
    expect(cpu.programAddresses).toEqual(['0', '1', '2', '3'])
    expect(cpu.programMemory).toEqual(['532', '23', '522', '19'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // decode
    expect(cpu.microStepState).toBe(4)
    expect(cpu.programAddresses).toEqual(['0', '1', '2', '3'])
    expect(cpu.programMemory).toEqual(['532', '23', '522', '19'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // exec_1
    expect(cpu.microStepState).toBe(5)
    expect(cpu.programAddresses).toEqual(['0', '1', '2', '3'])
    expect(cpu.programMemory).toEqual(['532', '23', '522', '19'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // complete
    expect(cpu.microStepState).toBe(0)
    expect(cpu.programAddresses).toEqual(['0', '1', '2', '3'])
    expect(cpu.programMemory).toEqual(['532', '23', '522', '19'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    // addi 19
    machine.microStep() // fetch_operator
    expect(cpu.microStepState).toBe(1)
    expect(cpu.programAddresses).toEqual(['2', '3', '4', '5'])
    expect(cpu.programMemory).toEqual(['522', '19', '277', '100'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // fetch_operand
    expect(cpu.microStepState).toBe(2)
    expect(cpu.programAddresses).toEqual(['2', '3', '4', '5'])
    expect(cpu.programMemory).toEqual(['522', '19', '277', '100'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // decode
    expect(cpu.microStepState).toBe(4)
    expect(cpu.programAddresses).toEqual(['2', '3', '4', '5'])
    expect(cpu.programMemory).toEqual(['522', '19', '277', '100'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // exec_1
    expect(cpu.microStepState).toBe(5)
    expect(cpu.programAddresses).toEqual(['2', '3', '4', '5'])
    expect(cpu.programMemory).toEqual(['522', '19', '277', '100'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // exec_2
    expect(cpu.microStepState).toBe(6)
    expect(cpu.programAddresses).toEqual(['2', '3', '4', '5'])
    expect(cpu.programMemory).toEqual(['522', '19', '277', '100'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // complete
    expect(cpu.microStepState).toBe(0)
    expect(cpu.programAddresses).toEqual(['2', '3', '4', '5'])
    expect(cpu.programMemory).toEqual(['522', '19', '277', '100'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    // store 100
    machine.microStep() // fetch_operator
    expect(cpu.microStepState).toBe(1)
    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.programMemory).toEqual(['277', '100', '99', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // fetch_operand
    expect(cpu.microStepState).toBe(2)
    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.programMemory).toEqual(['277', '100', '99', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // decode
    expect(cpu.microStepState).toBe(4)
    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.programMemory).toEqual(['277', '100', '99', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // exec_1
    expect(cpu.microStepState).toBe(5)
    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.programMemory).toEqual(['277', '100', '99', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1']) // 100, 101
    expect(cpu.dataMemory).toEqual(['532', '23']) // 42, 0

    machine.microStep() // complete
    expect(cpu.microStepState).toBe(0)
    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.programMemory).toEqual(['277', '100', '99', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    // halt
    machine.microStep() // fetch_operator
    expect(cpu.microStepState).toBe(1)
    expect(cpu.programAddresses).toEqual(['6', '7', '8', '9'])
    expect(cpu.programMemory).toEqual(['99', '0', '0', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // fetch_operand
    expect(cpu.microStepState).toBe(2)
    expect(cpu.programAddresses).toEqual(['6', '7', '8', '9'])
    expect(cpu.programMemory).toEqual(['99', '0', '0', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // decode
    expect(cpu.microStepState).toBe(4)
    expect(cpu.programAddresses).toEqual(['6', '7', '8', '9'])
    expect(cpu.programMemory).toEqual(['99', '0', '0', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // exec_1
    expect(cpu.microStepState).toBe(5)
    expect(cpu.programAddresses).toEqual(['6', '7', '8', '9'])
    expect(cpu.programMemory).toEqual(['99', '0', '0', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])

    machine.microStep() // complete
    expect(cpu.microStepState).toBe(0)
    expect(cpu.programAddresses).toEqual(['6', '7', '8', '9'])
    expect(cpu.programMemory).toEqual(['99', '0', '0', '0'])
    expect(cpu.dataAddresses).toEqual(['0', '1'])
    expect(cpu.dataMemory).toEqual(['532', '23'])
  })
})

describe('Test each assembly instructions', () => {
  let machine: Machine

  beforeEach(() => {
    machine = new Machine()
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

  test('MULHUI', () => {
    // The upper 16 unsigned bits of 65535 * 65535 are 65534 (-2 signed).
    machine.run('LOADI -1\nMULHUI -1\nHOLD')

    expect(machine.accumulator).toBe(-2)
  })

  test('JMPP', () => {
    // A positive accumulator value satisfies JMPP and jumps to 42.
    machine.run('LOADI 1\nJMPP Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JMPNN', () => {
    // One is nonnegative, so JMPNN jumps to 42.
    machine.run('LOADI 1\nJMPNN Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JMPNP', () => {
    // A negative accumulator satisfies JMPNP and jumps to 42.
    machine.run(
      'LOADI -1\nJMPNP Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JMPN', () => {
    // A negative accumulator satisfies JMPN and jumps to 42.
    machine.run('LOADI -1\nJMPN Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JMPZ', () => {
    // A zero accumulator satisfies JMPZ and jumps to 42.
    machine.run('LOADI 0\nJMPZ Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JMPNZ', () => {
    // One is nonzero, so JMPNZ jumps to 42.
    machine.run('LOADI 1\nJMPNZ Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JMPV', () => {
    // Adding 1 to 32767 sets the overflow flag for JMPV.
    machine.run(
      'LOADI 32767\nADDI 1\nJMPV Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JMPC', () => {
    // A left shift of -32768 sets the carry flag for JMPC.
    machine.run(
      'LOADI -32768\nSHLI 1\nJMPC Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JMP', () => {
    // An unconditional jump skips the zero value and loads 42.
    machine.run('JMP Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JGT', () => {
    // A positive accumulator satisfies JGT and jumps to 42.
    machine.run('LOADI 1\nJGT Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JGE', () => {
    // A nonnegative accumulator satisfies JGE and jumps to 42.
    machine.run('LOADI 1\nJGE Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JLT', () => {
    // A negative accumulator satisfies JLT and jumps to 42.
    machine.run('LOADI -1\nJLT Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('JLE', () => {
    // A negative accumulator satisfies JLE and jumps to 42.
    machine.run('LOADI -1\nJLE Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')

    expect(machine.accumulator).toBe(42)
  })

  test('JEQ', () => {
    // A zero accumulator satisfies JEQ and jumps to 42.
    machine.run('LOADI 0\nJEQ Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JNE', () => {
    // A nonzero accumulator satisfies JNE and jumps to 42.
    machine.run('LOADI 1\nJNE Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('JOV', () => {
    // Adding 1 to 32767 sets the overflow flag for JOV.
    machine.run(
      'LOADI 32767\nADDI 1\nJOV Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JOC', () => {
    // A left shift of -32768 sets the carry flag for JOC.
    machine.run(
      'LOADI -32768\nSHLI 1\nJOC Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JHI', () => {
    // An unsigned result above zero without carry satisfies JHI.
    machine.run(
      'LOADI 1\nSHLI 1\nJHI Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JHS', () => {
    // The carry-free unsigned result satisfies JHS.
    machine.run(
      'LOADI 1\nSHLI 1\nJHS Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JLO', () => {
    // The left shift sets the carry flag for JLO.
    machine.run(
      'LOADI -32768\nSHLI 1\nJLO Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('JLS', () => {
    // The left shift sets the carry flag for JLS.
    machine.run(
      'LOADI -32768\nSHLI 1\nJLS Target\nLOADI 0\nHOLD\nTarget:\nLOADI 42\nHOLD'
    )
    expect(machine.accumulator).toBe(42)
  })

  test('HALT', () => {
    // HALT stops before the final LOADI instruction.
    machine.run('LOADI 42\nHALT\nLOADI 7')
    expect(machine.accumulator).toBe(42)
  })

  test('HOLD', () => {
    // HOLD is a synonym for HALT and stops before LOADI 7.
    machine.run('LOADI 42\nHOLD\nLOADI 7')
    expect(machine.accumulator).toBe(42)
  })

  test('RESET', () => {
    // RESET restores the accumulator and stack pointer to their initial values.
    machine.run('LOADI 42\nRESET')

    expect(machine.accumulator).toBe(0)
    expect(machine.stackPointer).toBe(-2)
  })

  test('NOOP', () => {
    // NOOP leaves 42 in the accumulator for the following HOLD.
    machine.run('LOADI 42\nNOOP\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('LOADC', () => {
    // The carry-setting shift loads 1 into the accumulator through LOADC.
    machine.run('LOADI -32768\nSHLI 1\nLOADC\nHOLD')
    expect(machine.accumulator).toBe(1)
  })

  test('JSR', () => {
    // JSR calls the subroutine and returns at the instruction after the call.
    machine.run('JSR Subroutine\nLOADI 42\nHOLD\nSubroutine:\nLOADI 7\nRTS')
    expect(machine.accumulator).toBe(42)
  })

  test('RTS', () => {
    // RTS returns from the subroutine to LOADI 42.
    machine.run('JSR Subroutine\nLOADI 42\nHOLD\nSubroutine:\nLOADI 7\nRTS')
    expect(machine.accumulator).toBe(42)
  })

  test('PUSH', () => {
    // PUSH stores 42 on the stack and decrements the stack pointer.
    machine.run('LOADI 42\nPUSH\nHOLD')
    expect(machine.stackPointer).toBe(-3)
    expect(machine.getSigned(-3)).toBe(42)
  })

  test('POP', () => {
    // POP restores 42 from the stack and increments the stack pointer.
    machine.run('LOADI 42\nPUSH\nLOADI 7\nPOP\nHOLD')

    expect(machine.accumulator).toBe(42)
    expect(machine.stackPointer).toBe(-2)
  })

  test('RSV', () => {
    // RSV reserves one stack cell by decrementing the stack pointer.
    machine.run('RSV $1\nHOLD')

    expect(machine.stackPointer).toBe(-3)
  })

  test('REL', () => {
    // REL releases the reserved stack cell and restores the stack pointer.
    machine.run('RSV $1\nREL $1\nHOLD')

    expect(machine.stackPointer).toBe(-2)
  })

  test('CALL', () => {
    // CALL is the alternative notation for JSR.
    machine.run('CALL Subroutine\nLOADI 42\nHOLD\nSubroutine:\nLOADI 7\nRETURN')
    expect(machine.accumulator).toBe(42)
  })

  test('RETURN', () => {
    // RETURN is the alternative notation for RTS.
    machine.run('CALL Subroutine\nLOADI 42\nHOLD\nSubroutine:\nLOADI 7\nRETURN')
    expect(machine.accumulator).toBe(42)
  })

  test('WORD', () => {
    // WORD initializes the first memory cell with -42.
    machine.assemble('WORD -42')
    expect(machine.getSigned(0)).toBe(-42)
  })
})
