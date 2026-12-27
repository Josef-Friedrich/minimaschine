// oxlint-disable vitest/require-mock-type-parameters
import { describe, expect, it, vi } from 'vitest'

import { addressingModes, instructions } from './cpu-constants.js'
import { Cpu, DetailedCpu, SimpleCpu, microSteps } from './cpu.js'
import { Memory } from './memory.js'

type CpuConstructor = new (memory: Memory) => Cpu

const cpuImplementations: [string, CpuConstructor][] = [
  ['SimpleCpu', SimpleCpu],
  ['DetailedCpu', DetailedCpu]
]

function writeInstruction(
  memory: Memory,
  address: number,
  instruction: number,
  operand = 0
): void {
  memory.setWord(address, instruction)
  memory.setWord(address + 1, operand)
}

describe('Common CPU functions', (): void => {
  it('converts values for hexadecimal, unsigned, and signed displays', (): void => {
    const cpu = new SimpleCpu(new Memory())

    expect(cpu.formatHexadecimal(-1)).toBe('ffff')
    expect(cpu.formatHexadecimal(16)).toBe('0010')
    expect(cpu.formatUnsigned(-1)).toBe('65535')
    expect(cpu.toUnsigned(-32768)).toBe(32768)
    expect(cpu.toUnsigned(32767)).toBe(32767)
  })

  it('evaluates direct, immediate, indirect, and stack addressing modes', (): void => {
    const memory = new Memory()
    const cpu = new SimpleCpu(memory)
    cpu.stackPointer.value = 100
    memory.setWord(10, 20)
    memory.setWord(20, 37)
    memory.setWord(105, 200)
    memory.setWord(200, 41)

    expect(cpu.getOperandValue(10, addressingModes.absolute)).toBe(20)
    expect(cpu.getOperandValue(10, addressingModes.immediate)).toBe(10)
    expect(cpu.getOperandValue(10, addressingModes.indirect)).toBe(37)
    expect(cpu.getOperandValue(5, addressingModes.offset)).toBe(200)
    expect(cpu.getOperandValue(5, addressingModes.offsetIndirect)).toBe(41)
    expect(cpu.getOperandValue(5, addressingModes.offsetImmediate)).toBe(105)
  })

  it('updates the display when changing format and resets the CPU state', (): void => {
    const memory = new Memory()
    const cpu = new SimpleCpu(memory)
    const observer = {
      onDisplayUpdate: vi.fn(),
      setExecutionControlsEnabled: vi.fn(),
      reportError: vi.fn()
    }
    memory.setWord(0, -1)
    cpu.registerObserver(observer)

    cpu.setHexadecimalDisplay(true)
    expect(observer.onDisplayUpdate.mock.lastCall?.[0].programMemory).toEqual([
      'ffff',
      '0000',
      '0000',
      '0000'
    ])
    cpu.setHexadecimalDisplay(false)
    cpu.setUnsignedDisplay(true)
    expect(observer.onDisplayUpdate.mock.lastCall?.[0].programMemory).toEqual([
      '65535',
      '0',
      '0',
      '0'
    ])

    cpu.accumulator.value = 12
    cpu.progamCounter.value = 7
    cpu.eqFlag = true
    cpu.reset()

    expect(cpu.accumulator.value).toBe(0)
    expect(cpu.progamCounter.value).toBe(0)
    expect(cpu.stackPointer.value).toBe(-2)
    expect(cpu.eqFlag).toBe(false)
    expect(memory.getSignedWord(0)).toBe(-1)
    expect(observer.setExecutionControlsEnabled).toHaveBeenLastCalledWith(true)
  })

  it('omits unavailable display values in formatted observer updates', (): void => {
    const cpu = new SimpleCpu(new Memory())
    const observer = {
      onDisplayUpdate: vi.fn(),
      setExecutionControlsEnabled: vi.fn(),
      reportError: vi.fn()
    }
    cpu.registerObserver(observer)

    cpu.setHexadecimalDisplay(true)
    let update = observer.onDisplayUpdate.mock.lastCall?.[0]
    expect(update).toBeDefined()
    for (const key of [
      'dataValue',
      'addressValue',
      'alu1',
      'alu2',
      'alu3',
      'ir1',
      'microStep',
      'controlBusDisplay',
      'aluOp'
    ]) {
      expect(update).not.toHaveProperty(key)
    }
    expect(
      Object.values(update ?? {})
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value): value is string => typeof value === 'string')
    ).not.toContain('')

    cpu.setHexadecimalDisplay(false)
    cpu.setUnsignedDisplay(true)
    update = observer.onDisplayUpdate.mock.lastCall?.[0]
    expect(update).toBeDefined()
    expect(update).not.toHaveProperty('dataValue')
    expect(update).not.toHaveProperty('alu1')
    expect(update).not.toHaveProperty('alu2')
    expect(update).not.toHaveProperty('alu3')
  })

  it('updates only the memory windows supplied to publishDisplayUpdate', (): void => {
    const cpu = new SimpleCpu(new Memory())

    cpu.publishDisplayUpdate({
      programWindowStartAddress: 4,
      dataWindowStartAddress: 9,
      stackWindowStartAddress: -1
    })

    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.dataAddresses).toEqual(['9', '10'])
    expect(cpu.stackAddresses).toEqual(['65535', '0', '1'])

    cpu.publishDisplayUpdate({})

    expect(cpu.programAddresses).toEqual(['4', '5', '6', '7'])
    expect(cpu.dataAddresses).toEqual(['9', '10'])
    expect(cpu.stackAddresses).toEqual(['65535', '0', '1'])
  })
})

describe.each(cpuImplementations)('%s', (name, CpuType): void => {
  it('executes immediate loading, addition, and direct storing', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    writeInstruction(
      memory,
      0,
      instructions.load + addressingModes.immediate * 256,
      7
    )
    writeInstruction(
      memory,
      2,
      instructions.add + addressingModes.immediate * 256,
      5
    )
    writeInstruction(
      memory,
      4,
      instructions.store + addressingModes.absolute * 256,
      20
    )

    cpu.step()
    expect(cpu.accumulator.value).toBe(7)
    expect(cpu.progamCounter.value).toBe(2)

    cpu.step()
    expect(cpu.accumulator.value).toBe(12)
    expect(cpu.progamCounter.value).toBe(4)

    cpu.step()
    expect(memory.getSignedWord(20)).toBe(12)
    expect(cpu.progamCounter.value).toBe(6)
  })

  it('sets overflow and comparison flags for addition and comparison', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    writeInstruction(
      memory,
      0,
      instructions.add + addressingModes.immediate * 256,
      1
    )
    writeInstruction(
      memory,
      2,
      instructions.cmp + addressingModes.immediate * 256,
      -32768
    )
    cpu.accumulator.value = 32767

    cpu.step()
    expect(cpu.accumulator.value).toBe(-32768)
    expect(cpu.ovFlag).toBe(true)
    expect(cpu.crFlag).toBe(false)
    expect(cpu.ltFlag).toBe(true)

    cpu.step()
    expect(cpu.eqFlag).toBe(true)
    expect(cpu.ltFlag).toBe(false)
    expect(cpu.accumulator.value).toBe(-32768)
  })

  it('executes an unconditional jump to the specified address', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    writeInstruction(
      memory,
      0,
      instructions.jmp + addressingModes.absolute * 256,
      8
    )

    cpu.step()

    expect(cpu.progamCounter.value).toBe(8)
  })
})

describe('CPU detail microsteps', (): void => {
  it('executes fetching, decoding, and execution separately', (): void => {
    const memory = new Memory()
    const cpu = new DetailedCpu(memory)
    writeInstruction(
      memory,
      0,
      instructions.load + addressingModes.immediate * 256,
      9
    )

    cpu.executeMicroStep()
    expect(cpu.microStepState).toBe(microSteps.fetchOperand)
    expect(cpu.progamCounter.value).toBe(1)

    cpu.executeMicroStep()
    expect(cpu.microStepState).toBe(microSteps.decode)
    cpu.executeMicroStep()
    expect(cpu.microStepState).toBe(microSteps.executeFirst)
    cpu.executeMicroStep()
    expect(cpu.accumulator.value).toBe(9)
    expect(cpu.microStepState).toBe(microSteps.complete)

    cpu.executeMicroStep()
    expect(cpu.microStepState).toBe(microSteps.fetchOpcode)
  })
})
