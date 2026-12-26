/**
 * @module
 *
 * Provides a public API for parsing and running Minimaschine programs and
 * accessing the machine's memory.
 */

import { Parser, Scanner } from './assembly.js'
import { DetailedCpu } from './cpu.js'
import { ErrorManager } from './error-manager.js'
import { Memory } from './memory.js'

/**
 * Runs Minimaschine programs and provides access to memory and registers.
 */
export class MiniMaschine {
  /**
   * Machine memory used for programs and data.
   */
  private memory: Memory

  /**
   * Accumulates assembly and parsing errors.
   */
  private errors: ErrorManager

  /**
   * CPU that executes parsed machine instructions.
   */
  private cpu: DetailedCpu

  public extended: boolean = false

  /**
   * Create a machine with empty memory, an empty error manager, and a CPU.
   */
  constructor() {
    this.memory = new Memory()
    this.errors = new ErrorManager()
    this.cpu = new DetailedCpu(this.memory)
  }

  /**
   * Assembles source into shared memory and resets the CPU after success.
   *
   * @param sourceText - Assembly source code to parse.
   * @param clear - Whether to clear the memory and restore the reserved words
   *   at the top of the address space.
   */
  public assemble(sourceText: string, clear: boolean = true): void {
    if (clear) {
      this.memory.clearMemory()
    }
    new Parser(
      new Scanner(sourceText),
      this.memory,
      this.errors,
      this.extended
    ).parse()
    if (!this.errors.hasErrors) {
      this.cpu.reset()
    }
  }

  /**
   * Run the machine, optionally parsing source code before execution.
   *
   * @param source - Optional assembly source code to parse before execution.
   */
  public run(source?: string): void {
    if (source != null) {
      this.assemble(source)
    }
    this.cpu.run()
  }

  /**
   * Report the accumulator's current value.
   *
   * @returns The accumulator value.
   */
  public get accumulator(): number {
    return this.cpu.accumulator.value
  }

  /**
   * Writes a signed or unsigned 16-bit value to the given address.
   *
   * @param address - Address at which to write the word. Negative addresses are
   *   shifted by `65,536`, so `-1` addresses the final memory word.
   * @param value - Signed or unsigned 16-bit value to write.
   *
   * @throws {Error} If the address is not an integer or is outside the
   *   addressable range after negative-address normalization.
   * @throws {Error} If the value is not an integer or is outside the signed or
   *   unsigned 16-bit range.
   *
   * @see {@link Memory#setWord}
   */
  public setMemoryWord(address: number, value: number): void {
    this.memory.setWord(address, value)
  }

  /**
   * Reads a memory word as a signed 16-bit value from `-32,768` to `32,767`.
   *
   * @param address - Address from which to read the word. Negative addresses
   *   are shifted by `65,536`, so `-1` addresses the final memory word.
   *
   * @returns The word as a signed value from `-32,768` to `32,767`.
   *
   * @throws {Error} If the address is not an integer or is outside the
   *   addressable range after negative-address normalization.
   *
   * @see {@link Memory#getSignedWord}
   */
  public getSignedMemoryWord(address: number): number {
    return this.memory.getSignedWord(address)
  }

  /**
   * Reads a memory word as an unsigned 16-bit value from `0` to `65,535`.
   *
   * @param address - Address from which to read the word. Negative addresses
   *   are shifted by `65,536`, so `-1` addresses the final memory word.
   *
   * @returns The word as an unsigned value from `0` to `65,535`.
   *
   * @throws {Error} If the address is not an integer or is outside the
   *   addressable range after negative-address normalization.
   *
   * @see {@link Memory#getUnsignedWord}
   */
  public getUnsignedMemoryWord(address: number): number {
    return this.memory.getUnsignedWord(address)
  }

  /**
   * Restores registers, flags, and display state to their initial values.
   *
   * @see {@link DetailedCpu#reset}
   */
  public reset(): void {
    this.cpu.reset()
  }
}
