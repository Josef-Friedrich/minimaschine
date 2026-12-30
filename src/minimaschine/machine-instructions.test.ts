import { describe, expect, it, vi, type Mock } from 'vitest'

import { addressingModes } from './assembly-instructions.js'
import {
  Cpu,
  DetailedCpu,
  microSteps,
  SimpleCpu,
  type CpuObserver
} from './cpu.js'
import {
  machineInstructions,
  type MachineInstruction
} from './machine-instructions.js'
import { Memory } from './memory.js'

const noOperand = new Set<number>([
  machineInstructions.noop.opcode,
  machineInstructions.reset.opcode,
  machineInstructions.halt.opcode,
  machineInstructions.not.opcode,
  machineInstructions.loadc.opcode,
  machineInstructions.push.opcode,
  machineInstructions.pop.opcode,
  machineInstructions.rts.opcode
])

const jumps = new Set<number>([
  machineInstructions.jsr.opcode,
  machineInstructions.jgt.opcode,
  machineInstructions.jge.opcode,
  machineInstructions.jlt.opcode,
  machineInstructions.jle.opcode,
  machineInstructions.jeq.opcode,
  machineInstructions.jne.opcode,
  machineInstructions.jmp.opcode,
  machineInstructions.jov.opcode,
  machineInstructions.joc.opcode,
  machineInstructions.jhi.opcode,
  machineInstructions.jhs.opcode,
  machineInstructions.jlo.opcode,
  machineInstructions.jls.opcode
])

const scenarios = [
  {
    accumulator: 32767,
    operand: 1,
    eq: false,
    lt: false,
    ov: false,
    cr: false
  },
  { accumulator: -7, operand: 0, eq: true, lt: true, ov: false, cr: true },
  { accumulator: -32768, operand: -1, eq: false, lt: false, ov: true, cr: true }
]

function prepare<T extends Cpu>(
  cpu: T,
  instruction: MachineInstruction,
  scenario: (typeof scenarios)[number],
  index: number
): { address: number; mode: number } {
  const { opcode } = instruction
  const mode = noOperand.has(opcode)
    ? addressingModes.none
    : opcode === machineInstructions.rsv.opcode ||
        opcode === machineInstructions.rel.opcode
      ? addressingModes.immediate
      : jumps.has(opcode) || opcode === machineInstructions.store.opcode
        ? index === 1
          ? addressingModes.indirect
          : addressingModes.absolute
        : index === 0
          ? addressingModes.immediate
          : index === 1
            ? addressingModes.absolute
            : addressingModes.indirect
  const address = noOperand.has(opcode)
    ? 0
    : mode === addressingModes.immediate
      ? scenario.operand
      : 10

  cpu.extendedMode = true
  cpu.accumulator.value = scenario.accumulator
  cpu.stackPointer.value = 100
  cpu.eqFlag = scenario.eq
  cpu.ltFlag = scenario.lt
  cpu.ovFlag = scenario.ov
  cpu.crFlag = scenario.cr
  cpu.memory.setWord(0, opcode + mode * 256)
  cpu.memory.setWord(1, address)
  cpu.memory.setWord(
    10,
    mode === addressingModes.indirect ? 20 : scenario.operand
  )
  cpu.memory.setWord(20, scenario.operand)
  cpu.memory.setWord(100, 30)
  cpu.controlBusDisplay = 'previous'
  return { address, mode }
}

function state(cpu: Cpu): object {
  return {
    opcode: cpu.opcode,
    address: cpu.address,
    addressingMode: cpu.addressingMode,
    initialAddressingMode: cpu.initialAddressingMode,
    accumulator: cpu.accumulator.value,
    programCounter: cpu.programCounter.value,
    stackPointer: cpu.stackPointer.value,
    eq: cpu.eqFlag,
    lt: cpu.ltFlag,
    ov: cpu.ovFlag,
    cr: cpu.crFlag,
    controlBus: cpu.controlBusDisplay,
    changedAddress: cpu.memory.changedAddress,
    memory: cpu.memory.memory
  }
}

function observer(): {
  onDisplayUpdate: Mock<CpuObserver['onDisplayUpdate']>
  setExecutionControlsEnabled: Mock<CpuObserver['setExecutionControlsEnabled']>
  reportError: Mock<CpuObserver['reportError']>
} {
  return {
    onDisplayUpdate: vi.fn<CpuObserver['onDisplayUpdate']>(),
    setExecutionControlsEnabled:
      vi.fn<CpuObserver['setExecutionControlsEnabled']>(),
    reportError: vi.fn<CpuObserver['reportError']>()
  }
}

describe('machine instruction definitions', (): void => {
  it('covers every executable opcode exactly once', (): void => {
    const expected = {
      noop: 0,
      reset: 1,
      jsr: 5,
      rts: 6,
      rsv: 7,
      rel: 8,
      add: 10,
      sub: 11,
      mul: 12,
      div: 13,
      mod: 14,
      cmp: 15,
      divu: 16,
      modu: 17,
      mulh: 18,
      mulhu: 19,
      load: 20,
      store: 21,
      loadc: 22,
      push: 25,
      pop: 26,
      jgt: 30,
      jge: 31,
      jlt: 32,
      jle: 33,
      jeq: 34,
      jne: 35,
      jmp: 36,
      jov: 37,
      joc: 38,
      jhi: 40,
      jhs: 41,
      jlo: 42,
      jls: 43,
      and: 50,
      or: 51,
      xor: 52,
      shl: 53,
      shr: 54,
      shra: 55,
      not: 56,
      halt: 99
    }
    const actual = Object.values(machineInstructions).map(
      ({ opcode }) => opcode
    )

    expect(actual).toHaveLength(Object.keys(expected).length)
    expect(new Set(actual).size).toBe(actual.length)
    expect(new Set(actual)).toEqual(new Set(Object.values(expected)))
    expect(
      Object.fromEntries(
        Object.entries(machineInstructions).map(([name, { opcode }]) => [
          name,
          opcode
        ])
      )
    ).toEqual(expected)
  })

  it('rejects an unknown opcode before executing an ALU stage', (): void => {
    const cpu = new DetailedCpu(new Memory())
    cpu.opcode = 123
    cpu.accumulator.value = 7

    expect(() => cpu.executeFirstStage()).not.toThrow()
    expect(cpu.accumulator.value).toBe(7)
    expect(cpu.microStepState).toBe(microSteps.complete)
  })

  it('rejects an instruction without an ALU operation in an ALU stage', (): void => {
    const cpu = new DetailedCpu(new Memory())
    cpu.opcode = machineInstructions.noop.opcode

    expect(() => cpu.executeFirstStage()).not.toThrow()
    expect(cpu.microStepState).toBe(microSteps.complete)
  })

  it('omits ALU symbols instead of using empty strings', (): void => {
    expect(machineInstructions.noop).not.toHaveProperty('aluOp')
    expect(
      Object.values<MachineInstruction>(machineInstructions).every(
        ({ aluOpSymbol: aluOp }) => aluOp !== ''
      )
    ).toBe(true)
  })

  for (const instruction of Object.values<MachineInstruction>(
    machineInstructions
  )) {
    it(`dispatches simple CPU execution for ${instruction.mnemonic}`, (): void => {
      for (const [index, scenario] of scenarios.entries()) {
        const reference = new SimpleCpu(new Memory())
        const actual = new SimpleCpu(new Memory())
        prepare(reference, instruction, scenario, index)
        const { address, mode } = prepare(actual, instruction, scenario, index)
        const referenceObserver = observer()
        const actualObserver = observer()
        reference.registerObserver(referenceObserver)
        actual.registerObserver(actualObserver)

        reference.step()
        actual.opcode = instruction.opcode
        actual.address = address
        actual.addressingMode = mode
        actual.initialAddressingMode = mode
        actual.programCounter.value = 2
        instruction.executeOnFirstStage(actual)
        instruction.executeOnSecondStage?.(actual)

        expect(state(actual)).toEqual(state(reference))
        expect(actualObserver.reportError.mock.calls).toEqual(
          referenceObserver.reportError.mock.calls
        )
      }
    })

    it(`dispatches each detailed stage for ${instruction.mnemonic}`, (): void => {
      for (const [index, scenario] of scenarios.entries()) {
        const reference = new DetailedCpu(new Memory())
        const actual = new DetailedCpu(new Memory())
        const { address, mode } = prepare(
          reference,
          instruction,
          scenario,
          index
        )
        prepare(actual, instruction, scenario, index)
        for (const cpu of [reference, actual]) {
          cpu.opcode = instruction.opcode
          cpu.address = address
          cpu.addressingMode = mode
          cpu.initialAddressingMode = mode
          cpu.programCounter.value = 2
          cpu.microStepState = microSteps.executeFirst
        }
        const referenceObserver = observer()
        const actualObserver = observer()
        reference.registerObserver(referenceObserver)
        actual.registerObserver(actualObserver)

        reference.executeFirstStage()
        actual.executeFirstStage()
        if (instruction.executeOnSecondStage) {
          reference.executeSecondStage()
          actual.executeSecondStage()
        }

        expect(state(actual)).toEqual(state(reference))
        expect(actualObserver.onDisplayUpdate.mock.calls).toEqual(
          referenceObserver.onDisplayUpdate.mock.calls
        )
        expect(actualObserver.reportError.mock.calls).toEqual(
          referenceObserver.reportError.mock.calls
        )
        expect(actualObserver.setExecutionControlsEnabled.mock.calls).toEqual(
          referenceObserver.setExecutionControlsEnabled.mock.calls
        )
      }
    })
  }
})
