// oxlint-disable vitest/require-mock-type-parameters
import { describe, expect, it, vi } from 'vitest'

import { addressingModes } from './assembly-instructions.js'
import { Cpu, DetailedCpu, SimpleCpu, microSteps } from './cpu.js'
import { illegalOpcode, machineInstructions } from './machine-instructions.js'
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
      machineInstructions.load.opcode + addressingModes.immediate * 256,
      7
    )
    writeInstruction(
      memory,
      2,
      machineInstructions.add.opcode + addressingModes.immediate * 256,
      5
    )
    writeInstruction(
      memory,
      4,
      machineInstructions.store.opcode + addressingModes.absolute * 256,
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
      machineInstructions.add.opcode + addressingModes.immediate * 256,
      1
    )
    writeInstruction(
      memory,
      2,
      machineInstructions.cmp.opcode + addressingModes.immediate * 256,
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
      machineInstructions.jmp.opcode + addressingModes.absolute * 256,
      8
    )

    cpu.step()

    expect(cpu.progamCounter.value).toBe(8)
  })

  it.each([
    ['unknown opcode', 123, 0],
    ['immediate store', machineInstructions.store.opcode + 2 * 256, 7],
    ['disabled stack instruction', machineInstructions.push.opcode, 0]
  ])('reports an illegal instruction for %s', (_label, word, operand): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    const observer = {
      onDisplayUpdate: vi.fn(),
      setExecutionControlsEnabled: vi.fn(),
      reportError: vi.fn()
    }
    cpu.registerObserver(observer)
    cpu.accumulator.value = 42
    writeInstruction(memory, 0, word, operand)

    cpu.step()

    expect(cpu.opcode).toBe(illegalOpcode)
    expect(cpu.accumulator.value).toBe(42)
    expect(observer.reportError).toHaveBeenCalledWith('Illegaler Befehlscode')
    expect(observer.setExecutionControlsEnabled).toHaveBeenLastCalledWith(false)
  })

  it('reports division by zero and preserves the accumulator', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    const observer = {
      onDisplayUpdate: vi.fn(),
      setExecutionControlsEnabled: vi.fn(),
      reportError: vi.fn()
    }
    cpu.registerObserver(observer)
    cpu.accumulator.value = -7
    writeInstruction(
      memory,
      0,
      machineInstructions.div.opcode + addressingModes.immediate * 256
    )

    cpu.step()

    expect(cpu.accumulator.value).toBe(-7)
    expect([cpu.ovFlag, cpu.crFlag, cpu.ltFlag, cpu.eqFlag]).toEqual([
      true,
      true,
      true,
      false
    ])
    expect(observer.reportError).toHaveBeenCalledWith('Division durch 0')
  })

  it('executes extended stack calls and returns', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    cpu.setExtendedMode(true)
    cpu.stackPointer.value = 100
    cpu.accumulator.value = 42
    writeInstruction(
      memory,
      0,
      machineInstructions.jsr.opcode + addressingModes.indirect * 256,
      20
    )
    memory.setWord(20, 10)
    writeInstruction(memory, 10, machineInstructions.push.opcode)
    writeInstruction(memory, 12, machineInstructions.pop.opcode)
    writeInstruction(memory, 14, machineInstructions.rts.opcode)

    cpu.step()
    expect(cpu.progamCounter.value).toBe(10)
    expect(memory.getSignedWord(99)).toBe(2)
    cpu.step()
    expect(memory.getSignedWord(98)).toBe(42)
    cpu.accumulator.value = 0
    cpu.step()
    expect(cpu.accumulator.value).toBe(42)
    cpu.step()
    expect(cpu.progamCounter.value).toBe(2)
    expect(cpu.stackPointer.value).toBe(100)
  })

  it('disables execution controls on halt', (): void => {
    const memory = new Memory()
    const cpu = new CpuType(memory)
    const observer = {
      onDisplayUpdate: vi.fn(),
      setExecutionControlsEnabled: vi.fn(),
      reportError: vi.fn()
    }
    cpu.registerObserver(observer)
    writeInstruction(memory, 0, machineInstructions.halt.opcode)

    cpu.step()

    expect(cpu.opcode).toBe(machineInstructions.halt.opcode)
    expect(observer.setExecutionControlsEnabled).toHaveBeenLastCalledWith(false)
    expect(observer.reportError).not.toHaveBeenCalled()
  })
})

describe('CPU detail microsteps', (): void => {
  it('executes fetching, decoding, and execution separately', (): void => {
    const memory = new Memory()
    const cpu = new DetailedCpu(memory)
    writeInstruction(
      memory,
      0,
      machineInstructions.load.opcode + addressingModes.immediate * 256,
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

  it('publishes the two ALU stages before completing an addition', (): void => {
    const memory = new Memory()
    const cpu = new DetailedCpu(memory)
    const observer = {
      onDisplayUpdate: vi.fn(),
      setExecutionControlsEnabled: vi.fn(),
      reportError: vi.fn()
    }
    cpu.registerObserver(observer)
    cpu.accumulator.value = 7
    writeInstruction(
      memory,
      0,
      machineInstructions.add.opcode + addressingModes.immediate * 256,
      5
    )
    cpu.executeMicroStep()
    cpu.executeMicroStep()
    cpu.executeMicroStep()

    cpu.executeMicroStep()
    expect(cpu.accumulator.value).toBe(7)
    expect(cpu.microStepState).toBe(microSteps.executeSecond)
    expect(observer.onDisplayUpdate.mock.lastCall?.[0]).toMatchObject({
      microStep: 'exec_1',
      alu1: '7',
      alu2: '5',
      aluOp: '+'
    })

    cpu.executeMicroStep()
    expect(cpu.accumulator.value).toBe(12)
    expect(cpu.microStepState).toBe(microSteps.complete)
    expect(observer.onDisplayUpdate.mock.lastCall?.[0]).toMatchObject({
      microStep: 'exec_2',
      alu1: '7',
      alu2: '5',
      alu3: '12',
      aluOp: '+'
    })
  })

  describe('instruction dispatch', (): void => {
    it('uses the instruction definition for simple execution', (): void => {
      const handler = vi.spyOn(machineInstructions.load, 'executeOnStep')
      try {
        const memory = new Memory()
        const cpu = new SimpleCpu(memory)
        writeInstruction(
          memory,
          0,
          machineInstructions.load.opcode + addressingModes.immediate * 256,
          9
        )

        cpu.step()

        expect(handler).toHaveBeenCalledOnce()
        expect(handler).toHaveBeenCalledWith(cpu)
      } finally {
        handler.mockRestore()
      }
    })

    it('uses both instruction phases for detailed execution', (): void => {
      const first = vi.spyOn(machineInstructions.add.detailedStages, '0')
      const second = vi.spyOn(machineInstructions.add.detailedStages, '1')
      try {
        const memory = new Memory()
        const cpu = new DetailedCpu(memory)
        writeInstruction(
          memory,
          0,
          machineInstructions.add.opcode + addressingModes.immediate * 256,
          9
        )

        cpu.step()

        expect(first).toHaveBeenCalledOnce()
        expect(first).toHaveBeenCalledWith(cpu)
        expect(second).toHaveBeenCalledOnce()
        expect(second).toHaveBeenCalledWith(cpu)
      } finally {
        first.mockRestore()
        second.mockRestore()
      }
    })
  })
})
