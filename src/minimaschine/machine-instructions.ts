/**
 * @module
 *
 * Define machine instructions and their simple and detailed CPU execution
 * behavior.
 */

import { addressingModes, microSteps } from './cpu-execution-constants.js'
import type { DetailedCpu, SimpleCpu } from './cpu.js'

/**
 * Execute a single phase on the detailed CPU.
 *
 * @param cpu - Detailed CPU whose decoded instruction is being executed.
 */
export type DetailedStage = (cpu: DetailedCpu) => void

/**
 * Execution behavior for one machine opcode, after fetch and validation.
 *
 * The simple handler executes the decoded instruction after the program counter
 * has advanced past its operand. Detailed stages perform their existing state
 * transitions and display updates; fetch, decode, validation, and completion
 * remain the CPU's responsibility. The CPU's opcode must identify this
 * instruction, and the detailed CPU must already have resolved indirect and
 * stack-relative addressing as in its fetch stages.
 */
export interface MachineInstruction {
  /**
   * Canonical uppercase instruction mnemonic.
   */
  readonly mnemonic: string

  /**
   * Numeric machine opcode.
   */
  readonly opcode: number

  /**
   * ALU operation symbol, when the instruction has one.
   */
  readonly aluOp?: string

  /**
   * Execute the decoded instruction on the simple CPU.
   *
   * @param cpu - Simple CPU whose instruction state has already been decoded.
   */
  readonly executeOnStep: (cpu: SimpleCpu) => void

  /**
   * Ordered execution phases for the detailed CPU.
   *
   * Each phase updates the CPU's micro-step state and publishes its own display
   * update. The first phase may prepare operands for a second phase.
   */
  readonly detailedStages:
    | readonly [DetailedStage]
    | readonly [DetailedStage, DetailedStage]
}

/**
 * Machine instruction definitions indexed by their canonical lowercase names.
 */
export const machineInstructions = {
  /**
   * Complete an instruction without changing architectural state.
   */
  noop: {
    /**
     * Canonical mnemonic for `NOOP`.
     */
    mnemonic: 'NOOP',

    /**
     * Numeric opcode for `NOOP`.
     */
    opcode: 0,

    /**
     * Complete an instruction without changing architectural state.
     */
    executeOnStep: (): void => {},

    /**
     * Ordered detailed CPU execution phase for `NOOP`.
     */
    detailedStages: [
      /**
       * Complete the instruction and publish its display state.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Reset the CPU and clear machine memory.
   */
  reset: {
    /**
     * Canonical mnemonic for `RESET`.
     */
    mnemonic: 'RESET',

    /**
     * Numeric opcode for `RESET`.
     */
    opcode: 1,

    /**
     * Reset the CPU and clear machine memory.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      cpu.reset()
      cpu.memory.clear()
    },

    /**
     * Ordered detailed CPU execution phase for `RESET`.
     */
    detailedStages: [
      /**
       * Reset the CPU, clear memory, and publish the resulting state.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.reset()
        cpu.memory.clear()
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Save the return address on the stack and jump to a subroutine.
   */
  jsr: {
    /**
     * Canonical mnemonic for `JSR`.
     */
    mnemonic: 'JSR',

    /**
     * Numeric opcode for `JSR`.
     */
    opcode: 5,

    /**
     * Save the return address on the stack and jump to a subroutine.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.addressingMode == addressingModes.indirect) {
        cpu.address = cpu.memory.getUnsignedWord(cpu.address)
      }
      cpu.stackPointer.decrement(1)
      cpu.memory.setWord(cpu.stackPointer.value, cpu.progamCounter.value)
      cpu.progamCounter.value = cpu.address
    },

    /**
     * Ordered detailed CPU execution phases for `JSR`.
     */
    detailedStages: [
      /**
       * Decrement the stack pointer and publish its transition.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.executeSecond
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.result,
          alu2: '-1',
          alu3: '' + (cpu.result - 1),
          microStep: 'exec_1'
        })
        cpu.stackPointer.decrement(1)
      },

      /**
       * Store the return address and jump to the decoded subroutine target.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.complete
        cpu.controlBusDisplay = 'schreiben'
        cpu.memory.setWord(cpu.stackPointer.value, cpu.progamCounter.value)
        cpu.result =
          cpu.progamCounter.value < 0
            ? cpu.progamCounter.value + 65536
            : cpu.progamCounter.value
        cpu.progamCounter.value = cpu.address
        cpu.publishDisplayUpdate({
          dataValue: '' + cpu.result,
          addressValue:
            '' +
            (cpu.stackPointer.value < 0
              ? cpu.stackPointer.value + 65536
              : cpu.stackPointer.value),
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_2'
        })
      }
    ]
  },

  /**
   * Return to the address stored on the stack.
   */
  rts: {
    /**
     * Canonical mnemonic for `RTS`.
     */
    mnemonic: 'RTS',

    /**
     * Numeric opcode for `RTS`.
     */
    opcode: 6,

    /**
     * Return to the address stored on the stack.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      cpu.progamCounter.value = cpu.memory.getSignedWord(cpu.stackPointer.value)
      cpu.stackPointer.increment(1)
    },

    /**
     * Ordered detailed CPU execution phases for `RTS`.
     */
    detailedStages: [
      /**
       * Restore the program counter from the stack.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.controlBusDisplay = 'lesen'
        cpu.microStepState = microSteps.executeSecond
        cpu.result = cpu.memory.getSignedWord(cpu.stackPointer.value)
        cpu.progamCounter.value = cpu.result
        cpu.publishDisplayUpdate({
          dataValue: '' + (cpu.result < 0 ? cpu.result + 65536 : cpu.result),
          addressValue:
            '' +
            (cpu.stackPointer.value < 0
              ? cpu.stackPointer.value + 65536
              : cpu.stackPointer.value),
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      },

      /**
       * Advance the stack pointer after restoring the return address.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.complete
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.result,
          alu2: '1',
          alu3: '' + (cpu.result + 1),
          microStep: 'exec_2'
        })
        cpu.stackPointer.increment(1)
      }
    ]
  },

  /**
   * Reserve stack space by decrementing the stack pointer by the operand.
   */
  rsv: {
    /**
     * Canonical mnemonic for `RSV`.
     */
    mnemonic: 'RSV',

    /**
     * Numeric opcode for `RSV`.
     */
    opcode: 7,

    /**
     * Reserve stack space by decrementing the stack pointer by the operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      cpu.stackPointer.decrement(cpu.address)
    },

    /**
     * Ordered detailed CPU execution phase for `RSV`.
     */
    detailedStages: [
      /**
       * Reserve stack space by decrementing the stack pointer by the operand.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        let previousValue = 0
        cpu.microStepState = microSteps.complete
        previousValue =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.stackPointer.decrement(cpu.address)
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          alu1: '' + previousValue,
          alu2: '' + cpu.address,
          alu3: '' + cpu.result,
          ...(cpu.stackPointer.value !== -1
            ? { stackWindowStartAddress: cpu.stackPointer.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Release stack space by incrementing the stack pointer by the operand.
   */
  rel: {
    /**
     * Canonical mnemonic for `REL`.
     */
    mnemonic: 'REL',

    /**
     * Numeric opcode for `REL`.
     */
    opcode: 8,

    /**
     * Release stack space by incrementing the stack pointer by the operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      cpu.stackPointer.increment(cpu.address)
    },

    /**
     * Ordered detailed CPU execution phase for `REL`.
     */
    detailedStages: [
      /**
       * Release stack space by incrementing the stack pointer by the operand.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        let previousValue = 0
        cpu.microStepState = microSteps.complete
        previousValue =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.stackPointer.increment(cpu.address)
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          alu1: '' + previousValue,
          alu2: '' + cpu.address,
          alu3: '' + cpu.result,
          ...(cpu.stackPointer.value !== -1
            ? { stackWindowStartAddress: cpu.stackPointer.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Add the operand to the accumulator and update the status flags.
   */
  add: {
    /**
     * Canonical mnemonic for `ADD`.
     */
    mnemonic: 'ADD',

    /**
     * Numeric opcode for `ADD`.
     */
    opcode: 10,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '+',

    /**
     * Add the operand to the accumulator and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 + operand2
      cpu.ovFlag = result > 32767 || result < -32768
      cpu.crFlag = cpu.toUnsigned(operand1) + cpu.toUnsigned(operand2) > 65535
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `ADD`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `ADD` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Add the operand to the accumulator and update the status flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 + cpu.operand2
        cpu.ovFlag = cpu.result > 32767 || cpu.result < -32768
        cpu.crFlag =
          cpu.toUnsigned(cpu.operand1) + cpu.toUnsigned(cpu.operand2) > 65535
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.add.aluOp
        })
      }
    ]
  },

  /**
   * Subtract the operand from the accumulator and update the status flags.
   */
  sub: {
    /**
     * Canonical mnemonic for `SUB`.
     */
    mnemonic: 'SUB',

    /**
     * Numeric opcode for `SUB`.
     */
    opcode: 11,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '-',

    /**
     * Subtract the operand from the accumulator and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 - operand2
      cpu.ovFlag = result > 32767 || result < -32768
      cpu.crFlag = cpu.toUnsigned(operand1) - cpu.toUnsigned(operand2) < 0
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `SUB`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `SUB` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Subtract the operand from the accumulator and update the status flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 - cpu.operand2
        cpu.ovFlag = cpu.result > 32767 || cpu.result < -32768
        cpu.crFlag =
          cpu.toUnsigned(cpu.operand1) - cpu.toUnsigned(cpu.operand2) < 0
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.sub.aluOp
        })
      }
    ]
  },

  /**
   * Multiply the accumulator by the operand and update the status flags.
   */
  mul: {
    /**
     * Canonical mnemonic for `MUL`.
     */
    mnemonic: 'MUL',

    /**
     * Numeric opcode for `MUL`.
     */
    opcode: 12,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '*',

    /**
     * Multiply the accumulator by the operand and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 * operand2
      cpu.ovFlag = result > 32767 || result < -32768
      cpu.crFlag = cpu.toUnsigned(operand1) * cpu.toUnsigned(operand2) > 65535
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `MUL`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `MUL` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Multiply the accumulator by the operand and update the status flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 * cpu.operand2
        cpu.ovFlag = cpu.result > 32767 || cpu.result < -32768
        cpu.crFlag =
          cpu.toUnsigned(cpu.operand1) * cpu.toUnsigned(cpu.operand2) > 65535
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.mul.aluOp
        })
      }
    ]
  },

  /**
   * Divide the accumulator by the signed operand and update the status flags.
   */
  div: {
    /**
     * Canonical mnemonic for `DIV`.
     */
    mnemonic: 'DIV',

    /**
     * Numeric opcode for `DIV`.
     */
    opcode: 13,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '/',

    /**
     * Divide the accumulator by the signed operand and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      if (operand2 == 0) {
        cpu.reportError('Division durch 0')
        result = operand1
        cpu.ovFlag = true
        cpu.crFlag = true
      } else {
        result = Math.trunc(operand1 / operand2)
        cpu.ovFlag = false
        cpu.crFlag = false
      }
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `DIV`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `DIV` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Divide the accumulator by the signed operand and update the status
       * flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.operand2 == 0) {
          cpu.reportError('Division durch 0')
          cpu.result = cpu.operand1
          cpu.ovFlag = true
          cpu.crFlag = true
        } else {
          cpu.result = Math.trunc(cpu.operand1 / cpu.operand2)
          cpu.ovFlag = false
          cpu.crFlag = false
        }
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.div.aluOp
        })
      }
    ]
  },

  /**
   * Calculate the signed remainder and update the accumulator and status flags.
   */
  mod: {
    /**
     * Canonical mnemonic for `MOD`.
     */
    mnemonic: 'MOD',

    /**
     * Numeric opcode for `MOD`.
     */
    opcode: 14,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '%',

    /**
     * Calculate the signed remainder and update the accumulator and status
     * flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      if (operand2 == 0) {
        cpu.reportError('Division durch 0')
        result = 0
        cpu.ovFlag = true
        cpu.crFlag = true
      } else {
        result = operand1 % operand2
        cpu.ovFlag = false
        cpu.crFlag = false
      }
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `MOD`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `MOD` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Calculate the signed remainder and update the accumulator and status
       * flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.operand2 == 0) {
          cpu.reportError('Division durch 0')
          cpu.result = cpu.operand1
          cpu.ovFlag = true
          cpu.crFlag = true
        } else {
          cpu.result = cpu.operand1 % cpu.operand2
          cpu.ovFlag = false
          cpu.crFlag = false
        }
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.mod.aluOp
        })
      }
    ]
  },

  /**
   * Compare the accumulator with the operand without changing the accumulator.
   */
  cmp: {
    /**
     * Canonical mnemonic for `CMP`.
     */
    mnemonic: 'CMP',

    /**
     * Numeric opcode for `CMP`.
     */
    opcode: 15,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '-',

    /**
     * Compare the accumulator with the operand without changing the
     * accumulator.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 - operand2
      cpu.ovFlag = result > 32767 || result < -32768
      cpu.crFlag = cpu.toUnsigned(operand1) - cpu.toUnsigned(operand2) < 0
      cpu.ltFlag = (result & 0x8000) != 0
      cpu.eqFlag = operand1 == operand2
    },

    /**
     * Ordered detailed CPU execution phases for `CMP`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `CMP` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Compare the accumulator with the operand without changing the
       * accumulator.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 - cpu.operand2
        cpu.ovFlag = cpu.result > 32767 || cpu.result < -32768
        cpu.crFlag =
          cpu.toUnsigned(cpu.operand1) - cpu.toUnsigned(cpu.operand2) < 0
        cpu.ltFlag = (cpu.result & 0x8000) != 0
        cpu.eqFlag = cpu.operand1 == cpu.operand2
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          microStep: 'exec_2',
          aluOp: machineInstructions.cmp.aluOp
        })
      }
    ]
  },

  /**
   * Divide the accumulator by the operand as unsigned values.
   */
  divu: {
    /**
     * Canonical mnemonic for `DIVU`.
     */
    mnemonic: 'DIVU',

    /**
     * Numeric opcode for `DIVU`.
     */
    opcode: 16,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '/',

    /**
     * Divide the accumulator by the operand as unsigned values.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.toUnsigned(cpu.accumulator.value)
      operand2 = cpu.toUnsigned(
        cpu.getOperandValue(cpu.address, cpu.addressingMode)
      )
      if (operand2 == 0) {
        cpu.reportError('Division durch 0')
        result = operand1
        cpu.ovFlag = true
        cpu.crFlag = true
      } else {
        result = Math.trunc(operand1 / operand2)
        cpu.ovFlag = false
        cpu.crFlag = false
      }
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = false
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `DIVU`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `DIVU` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Divide the accumulator by the operand as unsigned values.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.operand2 == 0) {
          cpu.reportError('Division durch 0')
          cpu.result = cpu.operand1
          cpu.ovFlag = true
          cpu.crFlag = true
        } else {
          cpu.result = Math.trunc(
            cpu.toUnsigned(cpu.operand1) / cpu.toUnsigned(cpu.operand2)
          )
          cpu.ovFlag = false
          cpu.crFlag = false
        }
        cpu.accumulator.value = cpu.result
        cpu.ltFlag = false
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.toUnsigned(cpu.operand1),
          alu2: '' + cpu.toUnsigned(cpu.operand2),
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.divu.aluOp
        })
        cpu.result = cpu.accumulator.value
      }
    ]
  },

  /**
   * Calculate the remainder of unsigned accumulator and operand values.
   */
  modu: {
    /**
     * Canonical mnemonic for `MODU`.
     */
    mnemonic: 'MODU',

    /**
     * Numeric opcode for `MODU`.
     */
    opcode: 17,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '%',

    /**
     * Calculate the remainder of unsigned accumulator and operand values.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.toUnsigned(cpu.accumulator.value)
      operand2 = cpu.toUnsigned(
        cpu.getOperandValue(cpu.address, cpu.addressingMode)
      )
      if (operand2 == 0) {
        cpu.reportError('Division durch 0')
        result = 0
        cpu.ovFlag = true
        cpu.crFlag = true
      } else {
        result = operand1 % operand2
        cpu.ovFlag = false
        cpu.crFlag = false
      }
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = false
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `MODU`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `MODU` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Calculate the remainder of unsigned accumulator and operand values.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.operand2 == 0) {
          cpu.reportError('Division durch 0')
          cpu.result = cpu.operand1
          cpu.ovFlag = true
          cpu.crFlag = true
        } else {
          cpu.result =
            cpu.toUnsigned(cpu.operand1) % cpu.toUnsigned(cpu.operand2)
          cpu.ovFlag = false
          cpu.crFlag = false
        }
        cpu.accumulator.value = cpu.result
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.toUnsigned(cpu.operand1),
          alu2: '' + cpu.toUnsigned(cpu.operand2),
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.modu.aluOp
        })
        cpu.result = cpu.accumulator.value
      }
    ]
  },

  /**
   * Store the signed product divided by 65,536, truncated toward zero.
   */
  mulh: {
    /**
     * Canonical mnemonic for `MULH`.
     */
    mnemonic: 'MULH',

    /**
     * Numeric opcode for `MULH`.
     */
    opcode: 18,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '*',

    /**
     * Store the signed product divided by 65,536, truncated toward zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = Math.trunc((operand1 * operand2) / 65536)
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `MULH`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `MULH` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Store the signed product divided by 65,536, truncated toward zero.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = Math.trunc((cpu.operand1 * cpu.operand2) / 65536)
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.mulh.aluOp
        })
      }
    ]
  },

  /**
   * Store the unsigned product divided by 65,536, truncated toward zero.
   */
  mulhu: {
    /**
     * Canonical mnemonic for `MULHU`.
     */
    mnemonic: 'MULHU',

    /**
     * Numeric opcode for `MULHU`.
     */
    opcode: 19,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '*',

    /**
     * Store the unsigned product divided by 65,536, truncated toward zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.toUnsigned(cpu.accumulator.value)
      operand2 = cpu.toUnsigned(
        cpu.getOperandValue(cpu.address, cpu.addressingMode)
      )
      result = Math.trunc((operand1 * operand2) / 65536)
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = false
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `MULHU`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `MULHU` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Store the unsigned product divided by 65,536, truncated toward zero.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = Math.trunc(
          (cpu.toUnsigned(cpu.operand1) * cpu.toUnsigned(cpu.operand2)) / 65536
        )
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.ltFlag = false
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.toUnsigned(cpu.operand1),
          alu2: '' + cpu.toUnsigned(cpu.operand2),
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.mulhu.aluOp
        })
        cpu.result = cpu.accumulator.value
      }
    ]
  },

  /**
   * Load the operand into the accumulator and update the status flags.
   */
  load: {
    /**
     * Canonical mnemonic for `LOAD`.
     */
    mnemonic: 'LOAD',

    /**
     * Numeric opcode for `LOAD`.
     */
    opcode: 20,

    /**
     * Load the operand into the accumulator and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let result: number
      cpu.accumulator.value = cpu.getOperandValue(
        cpu.address,
        cpu.addressingMode
      )
      cpu.ovFlag = false
      cpu.crFlag = false
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phase for `LOAD`.
     */
    detailedStages: [
      /**
       * Load the operand into the accumulator and update the status flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.accumulator.value = cpu.getOperandValue(
          cpu.address,
          cpu.addressingMode
        )
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.result,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1'
          })
        } else {
          cpu.publishDisplayUpdate({
            microStep: 'exec_1'
          })
        }
      }
    ]
  },

  /**
   * Store the accumulator at the addressed memory location.
   */
  store: {
    /**
     * Canonical mnemonic for `STORE`.
     */
    mnemonic: 'STORE',

    /**
     * Numeric opcode for `STORE`.
     */
    opcode: 21,

    /**
     * Store the accumulator at the addressed memory location.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.addressingMode == addressingModes.indirect) {
        cpu.address = cpu.memory.getUnsignedWord(cpu.address)
      } else if (cpu.addressingMode == addressingModes.offset) {
        cpu.address = cpu.address + cpu.stackPointer.value
      } else if (cpu.addressingMode == addressingModes.offsetIndirect) {
        cpu.address = cpu.memory.getUnsignedWord(
          cpu.address + cpu.stackPointer.value
        )
      }
      cpu.memory.setWord(cpu.address, cpu.accumulator.value)
    },

    /**
     * Ordered detailed CPU execution phase for `STORE`.
     */
    detailedStages: [
      /**
       * Store the accumulator at the addressed memory location.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.controlBusDisplay = 'schreiben'
        cpu.memory.setWord(cpu.address, cpu.accumulator.value)
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          dataValue: '' + cpu.accumulator.value,
          addressValue:
            '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
          ...(cpu.address !== -1
            ? { dataWindowStartAddress: cpu.address }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Load the carry flag as zero or one into the accumulator.
   */
  loadc: {
    /**
     * Canonical mnemonic for `LOADC`.
     */
    mnemonic: 'LOADC',

    /**
     * Numeric opcode for `LOADC`.
     */
    opcode: 22,

    /**
     * Load the carry flag as zero or one into the accumulator.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let result: number
      cpu.accumulator.value = cpu.crFlag ? 1 : 0
      cpu.ovFlag = false
      cpu.crFlag = false
      result = cpu.accumulator.value
      cpu.ltFlag = false
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phase for `LOADC`.
     */
    detailedStages: [
      /**
       * Load the carry flag as zero or one into the accumulator.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.accumulator.value = cpu.crFlag ? 1 : 0
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = false
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Push the accumulator onto the stack.
   */
  push: {
    /**
     * Canonical mnemonic for `PUSH`.
     */
    mnemonic: 'PUSH',

    /**
     * Numeric opcode for `PUSH`.
     */
    opcode: 25,

    /**
     * Push the accumulator onto the stack.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      cpu.stackPointer.decrement(1)
      cpu.memory.setWord(cpu.stackPointer.value, cpu.accumulator.value)
    },

    /**
     * Ordered detailed CPU execution phases for `PUSH`.
     */
    detailedStages: [
      /**
       * Decrement the stack pointer and publish its transition.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.executeSecond
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.result,
          alu2: '-1',
          alu3: '' + (cpu.result - 1),
          microStep: 'exec_1'
        })
        cpu.stackPointer.decrement(1)
      },

      /**
       * Store the accumulator at the updated stack pointer.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.complete
        cpu.controlBusDisplay = 'schreiben'
        cpu.result = cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          dataValue: '' + cpu.accumulator.value,
          addressValue: '' + (cpu.result < 0 ? 65536 + cpu.result : cpu.result),
          ...(cpu.result !== -1 ? { stackWindowStartAddress: cpu.result } : {}),
          microStep: 'exec_2'
        })
        cpu.memory.setWord(cpu.result, cpu.accumulator.value)
      }
    ]
  },

  /**
   * Pop a stack value into the accumulator and update the status flags.
   */
  pop: {
    /**
     * Canonical mnemonic for `POP`.
     */
    mnemonic: 'POP',

    /**
     * Numeric opcode for `POP`.
     */
    opcode: 26,

    /**
     * Pop a stack value into the accumulator and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let result: number
      cpu.accumulator.value = cpu.memory.getSignedWord(cpu.stackPointer.value)
      cpu.stackPointer.increment(1)
      cpu.ovFlag = false
      cpu.crFlag = false
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `POP`.
     */
    detailedStages: [
      /**
       * Load the accumulator from the stack and update the status flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.executeSecond
        cpu.accumulator.value = cpu.memory.getSignedWord(cpu.stackPointer.value)
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          dataValue: '' + cpu.accumulator.value,
          addressValue: '' + cpu.result,
          ...(cpu.stackPointer.value !== -1
            ? { stackWindowStartAddress: cpu.stackPointer.value }
            : {}),
          microStep: 'exec_1'
        })
      },

      /**
       * Advance the stack pointer after loading the accumulator.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.complete
        cpu.result =
          cpu.stackPointer.value < 0
            ? cpu.stackPointer.value + 65536
            : cpu.stackPointer.value
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.result,
          alu2: '1',
          alu3: '' + (cpu.result + 1),
          microStep: 'exec_2'
        })
        cpu.stackPointer.increment(1)
      }
    ]
  },

  /**
   * Jump when the signed comparison is greater than zero.
   */
  jgt: {
    /**
     * Canonical mnemonic for `JGT`.
     */
    mnemonic: 'JGT',

    /**
     * Numeric opcode for `JGT`.
     */
    opcode: 30,

    /**
     * Jump when the signed comparison is greater than zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (!cpu.eqFlag && cpu.ltFlag == cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JGT`.
     */
    detailedStages: [
      /**
       * Jump when the signed comparison is greater than zero.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (!cpu.eqFlag && cpu.ltFlag == cpu.ovFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the signed comparison is greater than or equal to zero.
   */
  jge: {
    /**
     * Canonical mnemonic for `JGE`.
     */
    mnemonic: 'JGE',

    /**
     * Numeric opcode for `JGE`.
     */
    opcode: 31,

    /**
     * Jump when the signed comparison is greater than or equal to zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.ltFlag == cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JGE`.
     */
    detailedStages: [
      /**
       * Jump when the signed comparison is greater than or equal to zero.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.ltFlag == cpu.ovFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the signed comparison is less than zero.
   */
  jlt: {
    /**
     * Canonical mnemonic for `JLT`.
     */
    mnemonic: 'JLT',

    /**
     * Numeric opcode for `JLT`.
     */
    opcode: 32,

    /**
     * Jump when the signed comparison is less than zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.ltFlag != cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JLT`.
     */
    detailedStages: [
      /**
       * Jump when the signed comparison is less than zero.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.ltFlag != cpu.ovFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the signed comparison is less than or equal to zero.
   */
  jle: {
    /**
     * Canonical mnemonic for `JLE`.
     */
    mnemonic: 'JLE',

    /**
     * Numeric opcode for `JLE`.
     */
    opcode: 33,

    /**
     * Jump when the signed comparison is less than or equal to zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.ltFlag != cpu.ovFlag || cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JLE`.
     */
    detailedStages: [
      /**
       * Jump when the signed comparison is less than or equal to zero.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.ltFlag != cpu.ovFlag || cpu.eqFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the equality flag is set.
   */
  jeq: {
    /**
     * Canonical mnemonic for `JEQ`.
     */
    mnemonic: 'JEQ',

    /**
     * Numeric opcode for `JEQ`.
     */
    opcode: 34,

    /**
     * Jump when the equality flag is set.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JEQ`.
     */
    detailedStages: [
      /**
       * Jump when the equality flag is set.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.eqFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the equality flag is clear.
   */
  jne: {
    /**
     * Canonical mnemonic for `JNE`.
     */
    mnemonic: 'JNE',

    /**
     * Numeric opcode for `JNE`.
     */
    opcode: 35,

    /**
     * Jump when the equality flag is clear.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (!cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JNE`.
     */
    detailedStages: [
      /**
       * Jump when the equality flag is clear.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (!cpu.eqFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump unconditionally to the addressed target.
   */
  jmp: {
    /**
     * Canonical mnemonic for `JMP`.
     */
    mnemonic: 'JMP',

    /**
     * Numeric opcode for `JMP`.
     */
    opcode: 36,

    /**
     * Jump unconditionally to the addressed target.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.addressingMode == addressingModes.indirect) {
        cpu.address = cpu.memory.getUnsignedWord(cpu.address)
      }
      cpu.progamCounter.value = cpu.address
    },

    /**
     * Ordered detailed CPU execution phase for `JMP`.
     */
    detailedStages: [
      /**
       * Jump unconditionally to the addressed target.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.progamCounter.value = cpu.address
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the overflow flag is set.
   */
  jov: {
    /**
     * Canonical mnemonic for `JOV`.
     */
    mnemonic: 'JOV',

    /**
     * Numeric opcode for `JOV`.
     */
    opcode: 37,

    /**
     * Jump when the overflow flag is set.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JOV`.
     */
    detailedStages: [
      /**
       * Jump when the overflow flag is set.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.ovFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the carry flag is set.
   */
  joc: {
    /**
     * Canonical mnemonic for `JOC`.
     */
    mnemonic: 'JOC',

    /**
     * Numeric opcode for `JOC`.
     */
    opcode: 38,

    /**
     * Jump when the carry flag is set.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JOC`.
     */
    detailedStages: [
      /**
       * Jump when the carry flag is set.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.crFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when both the equality and carry flags are clear.
   */
  jhi: {
    /**
     * Canonical mnemonic for `JHI`.
     */
    mnemonic: 'JHI',

    /**
     * Numeric opcode for `JHI`.
     */
    opcode: 40,

    /**
     * Jump when both the equality and carry flags are clear.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (!cpu.eqFlag && !cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JHI`.
     */
    detailedStages: [
      /**
       * Jump when both the equality and carry flags are clear.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (!cpu.eqFlag && !cpu.crFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the carry flag is clear.
   */
  jhs: {
    /**
     * Canonical mnemonic for `JHS`.
     */
    mnemonic: 'JHS',

    /**
     * Numeric opcode for `JHS`.
     */
    opcode: 41,

    /**
     * Jump when the carry flag is clear.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (!cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JHS`.
     */
    detailedStages: [
      /**
       * Jump when the carry flag is clear.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (!cpu.crFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the carry flag is set.
   */
  jlo: {
    /**
     * Canonical mnemonic for `JLO`.
     */
    mnemonic: 'JLO',

    /**
     * Numeric opcode for `JLO`.
     */
    opcode: 42,

    /**
     * Jump when the carry flag is set.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JLO`.
     */
    detailedStages: [
      /**
       * Jump when the carry flag is set.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.crFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Jump when the carry or equality flag is set.
   */
  jls: {
    /**
     * Canonical mnemonic for `JLS`.
     */
    mnemonic: 'JLS',

    /**
     * Numeric opcode for `JLS`.
     */
    opcode: 43,

    /**
     * Jump when the carry or equality flag is set.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      if (cpu.crFlag || cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.progamCounter.value = cpu.address
      }
    },

    /**
     * Ordered detailed CPU execution phase for `JLS`.
     */
    detailedStages: [
      /**
       * Jump when the carry or equality flag is set.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        if (cpu.crFlag || cpu.eqFlag) {
          cpu.progamCounter.value = cpu.address
        }
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          microStep: 'exec_1'
        })
      }
    ]
  },

  /**
   * Apply bitwise AND to the accumulator and operand.
   */
  and: {
    /**
     * Canonical mnemonic for `AND`.
     */
    mnemonic: 'AND',

    /**
     * Numeric opcode for `AND`.
     */
    opcode: 50,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '&',

    /**
     * Apply bitwise AND to the accumulator and operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 & operand2
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `AND`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `AND` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Apply bitwise AND to the accumulator and operand.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 & cpu.operand2
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.and.aluOp
        })
      }
    ]
  },

  /**
   * Apply bitwise OR to the accumulator and operand.
   */
  or: {
    /**
     * Canonical mnemonic for `OR`.
     */
    mnemonic: 'OR',

    /**
     * Numeric opcode for `OR`.
     */
    opcode: 51,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '|',

    /**
     * Apply bitwise OR to the accumulator and operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 | operand2
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `OR`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `OR` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Apply bitwise OR to the accumulator and operand.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 | cpu.operand2
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.or.aluOp
        })
      }
    ]
  },

  /**
   * Apply bitwise XOR to the accumulator and operand.
   */
  xor: {
    /**
     * Canonical mnemonic for `XOR`.
     */
    mnemonic: 'XOR',

    /**
     * Numeric opcode for `XOR`.
     */
    opcode: 52,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '^',

    /**
     * Apply bitwise XOR to the accumulator and operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 ^ operand2
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `XOR`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `XOR` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Apply bitwise XOR to the accumulator and operand.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 ^ cpu.operand2
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.xor.aluOp
        })
      }
    ]
  },

  /**
   * Shift the accumulator left by the operand value.
   */
  shl: {
    /**
     * Canonical mnemonic for `SHL`.
     */
    mnemonic: 'SHL',

    /**
     * Numeric opcode for `SHL`.
     */
    opcode: 53,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '<<',

    /**
     * Shift the accumulator left by the operand value.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 << operand2
      cpu.ovFlag = false
      cpu.crFlag = ((cpu.toUnsigned(operand1) << operand2) & 0x10000) != 0
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `SHL`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `SHL` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Shift the accumulator left by the operand value.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 << cpu.operand2
        cpu.ovFlag = false
        cpu.crFlag =
          ((cpu.toUnsigned(cpu.operand1) << cpu.operand2) & 0x10000) != 0
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.shl.aluOp
        })
      }
    ]
  },

  /**
   * Shift the accumulator right with zero fill by the operand value.
   */
  shr: {
    /**
     * Canonical mnemonic for `SHR`.
     */
    mnemonic: 'SHR',

    /**
     * Numeric opcode for `SHR`.
     */
    opcode: 54,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '>>',

    /**
     * Shift the accumulator right with zero fill by the operand value.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = (operand1 & 0x000ffff) >> operand2
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `SHR`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `SHR` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Shift the accumulator right with zero fill by the operand value.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = (cpu.operand1 & 0x000ffff) >> cpu.operand2
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.shr.aluOp
        })
      }
    ]
  },

  /**
   * Shift the accumulator right with sign extension by the operand value.
   */
  shra: {
    /**
     * Canonical mnemonic for `SHRA`.
     */
    mnemonic: 'SHRA',

    /**
     * Numeric opcode for `SHRA`.
     */
    opcode: 55,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '>>',

    /**
     * Shift the accumulator right with sign extension by the operand value.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let operand2: number
      let result: number
      operand1 = cpu.accumulator.value
      operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 >> operand2
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `SHRA`.
     */
    detailedStages: [
      /**
       * Prepare the operands for `SHRA` and publish the ALU inputs.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       *
       * @throws {Error} If the current opcode is unknown or has no ALU
       *   operation.
       */
      (cpu: DetailedCpu): void => {
        const instruction = machineInstructionsByOpcode.get(cpu.opcode)
        if (!instruction) {
          throw new Error(`Unknown machine opcode: ${cpu.opcode}`)
        }
        if (instruction.aluOp === undefined) {
          throw new Error(`No ALU operation for machine opcode: ${cpu.opcode}`)
        }
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
        cpu.microStepState = microSteps.executeSecond
        if (cpu.addressingMode == addressingModes.absolute) {
          cpu.publishDisplayUpdate({
            dataValue: '' + cpu.operand2,
            addressValue:
              '' + (cpu.address < 0 ? 65536 + cpu.address : cpu.address),
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            ...(cpu.address !== -1
              ? { dataWindowStartAddress: cpu.address }
              : {}),
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        } else {
          cpu.publishDisplayUpdate({
            alu1: '' + cpu.operand1,
            alu2: '' + cpu.operand2,
            microStep: 'exec_1',
            ...(instruction.aluOp !== undefined && instruction.aluOp !== ''
              ? { aluOp: instruction.aluOp }
              : {})
          })
        }
      },

      /**
       * Shift the accumulator right with sign extension by the operand value.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = cpu.operand1 >> cpu.operand2
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu2: '' + cpu.operand2,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.shra.aluOp
        })
      }
    ]
  },

  /**
   * Invert the accumulator bits and update the status flags.
   *
   * The simple CPU also follows its existing ADD fallthrough path.
   */
  not: {
    /**
     * Canonical mnemonic for `NOT`.
     */
    mnemonic: 'NOT',

    /**
     * Numeric opcode for `NOT`.
     */
    opcode: 56,

    /**
     * ALU operation symbol displayed for this instruction.
     */
    aluOp: '~',

    /**
     * Invert the accumulator bits and update the status flags.
     *
     * Preserve the simple CPU ADD fallthrough after inversion.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnStep: (cpu: SimpleCpu): void => {
      let operand1: number
      let result: number
      operand1 = cpu.accumulator.value
      result = ~operand1
      cpu.ovFlag = false
      cpu.crFlag = false
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
      // Preserve SimpleCpu's existing fallthrough from NOT to ADD.
      operand1 = cpu.accumulator.value
      const operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      result = operand1 + operand2
      cpu.ovFlag = result > 32767 || result < -32768
      cpu.crFlag = cpu.toUnsigned(operand1) + cpu.toUnsigned(operand2) > 65535
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    },

    /**
     * Ordered detailed CPU execution phases for `NOT`.
     */
    detailedStages: [
      /**
       * Capture the accumulator value for the bitwise inversion.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.operand1 = cpu.accumulator.value
        cpu.microStepState = microSteps.executeSecond
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          microStep: 'exec_1'
        })
      },

      /**
       * Invert the captured accumulator value and update the status flags.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.result = ~cpu.operand1
        cpu.ovFlag = false
        cpu.crFlag = false
        cpu.accumulator.value = cpu.result
        cpu.result = cpu.accumulator.value
        cpu.ltFlag = cpu.result < 0
        cpu.eqFlag = cpu.result == 0
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          alu1: '' + cpu.operand1,
          alu3: '' + cpu.result,
          microStep: 'exec_2',
          aluOp: machineInstructions.not.aluOp
        })
      }
    ]
  },

  /**
   * Complete the instruction so the CPU can stop execution.
   */
  halt: {
    /**
     * Canonical mnemonic for `HALT`.
     */
    mnemonic: 'HALT',

    /**
     * Numeric opcode for `HALT`.
     */
    opcode: 99,

    /**
     * Complete the instruction so the CPU can stop execution.
     */
    executeOnStep: (): void => {},

    /**
     * Ordered detailed CPU execution phase for `HALT`.
     */
    detailedStages: [
      /**
       * Complete the instruction and publish its display state.
       *
       * @param cpu - Detailed CPU with the decoded instruction state.
       */
      (cpu: DetailedCpu): void => {
        cpu.controlBusDisplay = ''
        cpu.microStepState = microSteps.complete
        cpu.publishDisplayUpdate({
          microStep: 'exec_1'
        })
      }
    ]
  }
} as const satisfies Record<string, MachineInstruction>

export type MachineInstructionID = keyof typeof machineInstructions

/**
 * Invalid-opcode sentinel, not an executable instruction.
 */
export const illegalOpcode = -1

/**
 * Instruction definitions indexed by numeric opcode.
 */
const machineInstructionsByOpcode = new Map<number, MachineInstruction>(
  Object.values(machineInstructions).map(
    /**
     * Pair an instruction's opcode with its definition.
     *
     * @param instruction - Definition to index.
     *
     * @returns The opcode and corresponding instruction definition.
     */
    (instruction) => [instruction.opcode, instruction]
  )
)

/**
 * Returns an executable instruction for an opcode, if one exists.
 *
 * @param opcode - Numeric instruction opcode.
 */
export function getMachineInstruction(
  opcode: number
): MachineInstruction | undefined {
  return machineInstructionsByOpcode.get(opcode)
}
