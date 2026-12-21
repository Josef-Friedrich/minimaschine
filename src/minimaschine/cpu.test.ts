import { describe, expect, it, vi } from 'vitest'

import { CpuAddressingModes, CpuInstructions } from './cpu-konstanten.js'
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

    expect(cpu.getOperandValue(10, CpuAddressingModes.absolute)).toBe(20)
    expect(cpu.getOperandValue(10, CpuAddressingModes.immediate)).toBe(10)
    expect(cpu.getOperandValue(10, CpuAddressingModes.indirect)).toBe(37)
    expect(cpu.getOperandValue(5, CpuAddressingModes.offset)).toBe(200)
    expect(cpu.getOperandValue(5, CpuAddressingModes.offsetIndirect)).toBe(41)
    expect(cpu.getOperandValue(5, CpuAddressingModes.offsetImmediate)).toBe(105)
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
    expect(observer.onDisplayUpdate.mock.lastCall?.[15]).toEqual([
      'ffff',
      '0000',
      '0000',
      '0000'
    ])
    cpu.setHexadecimalDisplay(false)
    cpu.setUnsignedDisplay(true)
    expect(observer.onDisplayUpdate.mock.lastCall?.[15]).toEqual([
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
})

describe.each(cpuImplementations)('%s', (name, CpuType): void => {
  it('executes immediate loading, addition, and direct storing', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    writeInstruction(
      memory,
      0,
      CpuInstructions.load + CpuAddressingModes.immediate * 256,
      7
    )
    writeInstruction(
      memory,
      2,
      CpuInstructions.add + CpuAddressingModes.immediate * 256,
      5
    )
    writeInstruction(
      memory,
      4,
      CpuInstructions.store + CpuAddressingModes.absolute * 256,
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
      CpuInstructions.add + CpuAddressingModes.immediate * 256,
      1
    )
    writeInstruction(
      memory,
      2,
      CpuInstructions.cmp + CpuAddressingModes.immediate * 256,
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
      CpuInstructions.jmp + CpuAddressingModes.absolute * 256,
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
      CpuInstructions.load + CpuAddressingModes.immediate * 256,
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
