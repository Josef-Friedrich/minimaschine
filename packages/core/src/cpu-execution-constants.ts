/**
 * Shared CPU addressing and execution state constants.
 */

/**
 * Encoded addressing mode values stored alongside instruction opcodes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L51|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L49|Original Javascript source code}
 */
export const addressingModes = {
  none: 0,

  /**
   * Direct addressing, in the form `<address>`: the address component specifies
   * the address of the memory cell to be accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD 67
   *   ```
   */
  absolute: 1,

  /**
   * Immediate addressing, in the form `$<address>`: the address component is
   * the operand; Immediate addressing mode puts the actual constant value right
   * inside the machine instruction itself “immediate“ pseudo-instructions
   * ending in `I` have the same effect.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD $67
   *   ```
   *
   *   or
   *
   *   ```
   *   LOADI 67
   *   ```
   */
  immediate: 2,

  /**
   * Indirect addressing, in the form `(<address>)`: the address component
   * specifies a memory cell that contains the address of the memory cell to be
   * accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD (67)
   *   ```
   */
  indirect: 3,

  /**
   * Offset addressing in the form `<address>(SP)`: the sum of the address and
   * the stack pointer value specifies the address of the memory cell to be
   * accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD 67(SP)
   *   ```
   */
  offset: 4,

  /**
   * Offset-indirect addressing in the form `@<address>(SP)`: the sum of the
   * address and the stack pointer value specifies a memory cell that contains
   * the address of the memory cell to be accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD @67(SP)
   *   ```
   */
  offsetIndirect: 5,

  /**
   * Immediate-offset addressing in the form `$<address>(SP)`: the address
   * component — i.e., the sum of the stack pointer value and the address —
   * serves as the operand.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD $67(SP)
   *   ```
   */
  offsetImmediate: 6
} as const

/**
 * Micro-operation states used by the detailed CPU implementation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MikroSchritte.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L632|Original Javascript source code}
 */
export const microSteps = {
  /**
   * Displayed as `complete`
   */
  complete: 0,

  /**
   * Displayed as `fetch_operator`
   */
  fetchOpcode: 1,

  /**
   * Displayed as `fetch_operand`
   */
  fetchOperand: 2,

  /**
   * Displayed as `fetch_indir`
   */
  fetchIndirect: 3,

  /**
   * Displayed as `decode`
   */
  decode: 4,

  /**
   * Displayed as `exec_1`
   */
  executeFirst: 5,

  /**
   * Displayed as `exec_2`
   */
  executeSecond: 6
} as const

/**
 * Names a micro-operation state of the detailed CPU implementation.
 */
export type MicroStep = keyof typeof microSteps

/**
 * Numeric code of a micro-operation state.
 *
 * - 0: `complete`
 * - 1: `fetch_operator`
 * - 2: `fetch_operand`
 * - 3: `fetch_indir`
 * - 4: `decode`
 * - 5: `exec_1`
 * - 6: `exec_2`
 */
export type MicroStepCode = (typeof microSteps)[keyof typeof microSteps]

export const microStepsNg = {
  complete: 0,

  fetch_operator: 1,

  fetch_operand: 2,

  fetch_indir: 3,

  decode: 4,

  exec_1: 5,

  exec_2: 6
} as const

export type MicroStepNg = keyof typeof microStepsNg
