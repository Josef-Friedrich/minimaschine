/**
 * @module
 *
 * Define machine instructions and their simple and detailed CPU execution
 * behavior.
 */

import { addressingModes } from './cpu-execution-constants.js'
import type { SimpleCpu } from './cpu.js'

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
   * An ALU operation symbol, such as the plus (`+`) sign in the ADD
   * instruction—provided the instruction includes one.
   *
   * This symbol is positioned at the top center of the `V`.
   */
  readonly aluOpSymbol?: string

  /**
   * Execute the first stage of the decoded instruction.
   *
   * @param cpu - Simple CPU whose instruction state has already been decoded.
   */
  readonly executeOnFirstStage: (cpu: SimpleCpu) => void

  /**
   * Execute the optional second stage of the decoded instruction.
   *
   * @param cpu - Simple CPU whose instruction state has already been decoded.
   */
  readonly executeOnSecondStage?: (cpu: SimpleCpu) => void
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
    executeOnFirstStage: (): void => {}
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      cpu.reset()
      cpu.memory.clear()
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.addressingMode == addressingModes.indirect) {
        cpu.address = cpu.memory.getUnsignedWord(cpu.address)
      }
      cpu.stackPointer.decrement(1)
      cpu.memory.setWord(cpu.stackPointer.value, cpu.programCounter.value)
      cpu.programCounter.value = cpu.address
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      cpu.programCounter.value = cpu.memory.getSignedWord(
        cpu.stackPointer.value
      )
      cpu.stackPointer.increment(1)
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      cpu.stackPointer.decrement(cpu.address)
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      cpu.stackPointer.increment(cpu.address)
    }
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
    aluOpSymbol: '+',

    /**
     * Add the operand to the accumulator and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      void cpu
    },

    executeOnSecondStage: (cpu: SimpleCpu): void => {
      const operand1 = cpu.accumulator.value
      const operand2 = cpu.getOperandValue(cpu.address, cpu.addressingMode)
      let result: number
      result = operand1 + operand2
      cpu.ovFlag = result > 32767 || result < -32768
      cpu.crFlag = cpu.toUnsigned(operand1) + cpu.toUnsigned(operand2) > 65535
      cpu.accumulator.value = result
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    }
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
    aluOpSymbol: '-',

    /**
     * Subtract the operand from the accumulator and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '*',

    /**
     * Multiply the accumulator by the operand and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '/',

    /**
     * Divide the accumulator by the signed operand and update the status flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '%',

    /**
     * Calculate the signed remainder and update the accumulator and status
     * flags.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '-',

    /**
     * Compare the accumulator with the operand without changing the
     * accumulator.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '/',

    /**
     * Divide the accumulator by the operand as unsigned values.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '%',

    /**
     * Calculate the remainder of unsigned accumulator and operand values.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '*',

    /**
     * Store the signed product divided by 65,536, truncated toward zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '*',

    /**
     * Store the unsigned product divided by 65,536, truncated toward zero.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      let result: number
      cpu.accumulator.value = cpu.crFlag ? 1 : 0
      cpu.ovFlag = false
      cpu.crFlag = false
      result = cpu.accumulator.value
      cpu.ltFlag = false
      cpu.eqFlag = result == 0
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      cpu.stackPointer.decrement(1)
      cpu.memory.setWord(cpu.stackPointer.value, cpu.accumulator.value)
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      let result: number
      cpu.accumulator.value = cpu.memory.getSignedWord(cpu.stackPointer.value)
      cpu.stackPointer.increment(1)
      cpu.ovFlag = false
      cpu.crFlag = false
      result = cpu.accumulator.value
      cpu.ltFlag = result < 0
      cpu.eqFlag = result == 0
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (!cpu.eqFlag && cpu.ltFlag == cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.ltFlag == cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.ltFlag != cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.ltFlag != cpu.ovFlag || cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (!cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.addressingMode == addressingModes.indirect) {
        cpu.address = cpu.memory.getUnsignedWord(cpu.address)
      }
      cpu.programCounter.value = cpu.address
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.ovFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (!cpu.eqFlag && !cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (!cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.crFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    executeOnFirstStage: (cpu: SimpleCpu): void => {
      if (cpu.crFlag || cpu.eqFlag) {
        if (cpu.addressingMode == addressingModes.indirect) {
          cpu.address = cpu.memory.getUnsignedWord(cpu.address)
        }
        cpu.programCounter.value = cpu.address
      }
    }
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
    aluOpSymbol: '&',

    /**
     * Apply bitwise AND to the accumulator and operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '|',

    /**
     * Apply bitwise OR to the accumulator and operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '^',

    /**
     * Apply bitwise XOR to the accumulator and operand.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '<<',

    /**
     * Shift the accumulator left by the operand value.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '>>',

    /**
     * Shift the accumulator right with zero fill by the operand value.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '>>',

    /**
     * Shift the accumulator right with sign extension by the operand value.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    aluOpSymbol: '~',

    /**
     * Invert the accumulator bits and update the status flags.
     *
     * Preserve the simple CPU ADD fallthrough after inversion.
     *
     * @param cpu - Simple CPU with the decoded instruction state.
     */
    executeOnFirstStage: (cpu: SimpleCpu): void => {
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
    }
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
    executeOnFirstStage: (): void => {}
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
