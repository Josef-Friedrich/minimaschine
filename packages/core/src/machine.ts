/**
 * @module
 *
 * Provides a public API for parsing and running Minimaschine programs and
 * accessing the machine's memory.
 */

import { Parser, Scanner } from './assembly.js'
import { DetailedCpu, type CpuObserver } from './cpu.js'
import { ErrorManager } from './error-manager.js'
import { Memory } from './memory.js'
import {
  SimpleParser as SimpleMiniLanguageParser,
  ExtendedParser as ExtendedMiniLanguageParser
} from './minilanguage.js'
import { PseudocodeParser, ExtendedPseudocodeParser } from './pseudocode.js'

/**
 * Acts as a [facade](https://en.wikipedia.org/wiki/Facade_pattern) for the
 * Minimaschine components, coordinating assembly, memory, error handling, and
 * CPU execution behind a simplified public API. Use this class to assemble and
 * run programs and to access memory, registers, and status flags without
 * coordinating the underlying components directly.
 */
export class Machine {
  /**
   * Machine memory used for programs and data.
   */
  public memory: Memory

  /**
   * Accumulates assembly and parsing errors.
   */
  public errors: ErrorManager

  /**
   * CPU that executes parsed machine instructions.
   */
  public cpu: DetailedCpu

  /**
   * Both the assembly language and the two high-level languages — “Pseudocode”
   * and "Minisprache" — come in two versions: with and without an extension. If
   * this attribute is set to true, these three languages are accepted in their
   * extended mode.
   */
  public extended: boolean = false

  /**
   * Create a machine with empty memory, an error manager, and a CPU.
   */
  constructor() {
    this.memory = new Memory()
    this.errors = new ErrorManager()
    this.cpu = new DetailedCpu(this.memory)
  }

  // Register //////////////////////////////////////////////////////////////////

  /**
   * Report the program counter's current value.
   *
   * @returns The program counter value.
   *
   * @see {@link DetailedCpu#programCounter}
   */
  public get progamCounter(): number {
    return this.cpu.programCounter.value
  }

  /**
   * Report the accumulator’s current value.
   *
   * @returns The accumulator value.
   *
   * @see {@link DetailedCpu#accumulator}
   */
  public get accumulator(): number {
    return this.cpu.accumulator.value
  }

  /**
   * Report the stack pointer’s current value.
   *
   * @returns The stack pointer’ value.
   *
   * @see {@link DetailedCpu#stackPointer}
   */
  public get stackPointer(): number {
    return this.cpu.stackPointer.value
  }

  /**
   * Report the opcode of the most recently executed instruction.
   */
  public get opcode(): number {
    return this.cpu.opcode
  }

  /**
   * Report the maximum duration for continuous execution, in seconds.
   */
  public get executionTimeLimit(): number {
    return this.cpu.executionTimeLimit
  }

  // Flags /////////////////////////////////////////////////////////////////////

  /**
   * Report the equality, zero or `Z` flag.
   *
   * @returns `true` if the accumulator equals zero; otherwise `false`.
   *
   * @see {@link DetailedCpu#eqFlag}
   */
  public get Z(): boolean {
    return this.cpu.eqFlag
  }

  /**
   * Report the less-than, negative or `N` flag.
   *
   * @returns `true` if the accumulator is negative; otherwise `false`.
   *
   * @see {@link DetailedCpu#ltFlag}
   */
  public get N(): boolean {
    return this.cpu.ltFlag
  }

  /**
   * Report the overflow or `V` flag.
   *
   * @returns `true` if the previous operation overflowed; otherwise `false`.
   *
   * @see {@link DetailedCpu#ovFlag}
   */
  public get V(): boolean {
    return this.cpu.ovFlag
  }

  /**
   * Report the carry or `C` flag.
   *
   * @returns `true` if the previous operation produced a carry; otherwise
   *   `false`.
   *
   * @see {@link DetailedCpu#crFlag}
   */
  public get C(): boolean {
    return this.cpu.crFlag
  }

  // Memory ////////////////////////////////////////////////////////////////////

  /**
   * Write a signed or unsigned 16-bit value to the given address.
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
  public set(address: number, value: number): void {
    this.memory.setWord(address, value)
  }

  /**
   * Read a memory word as a signed 16-bit value from `-32,768` to `32,767`.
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
  public getSigned(address: number): number {
    return this.memory.getSignedWord(address)
  }

  /**
   * Read a memory word as an unsigned 16-bit value from `0` to `65,535`.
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
  public getUnsigned(address: number): number {
    return this.memory.getUnsignedWord(address)
  }

  // Languages /////////////////////////////////////////////////////////////////

  /**
   * Assemble source into shared memory and reset the CPU after success.
   *
   * @param sourceText - Assembly source code to parse.
   * @param clear - Optional; whether to clear the memory and restore the
   *   reserved words at the top of the address space.
   */
  public assemble(sourceText: string, clear: boolean = true): void {
    if (clear) {
      this.memory.clear()
    }
    this.cpu.extendedMode = this.extended
    new Parser(
      new Scanner(sourceText),
      this.memory,
      this.errors,
      this.extended
    ).parse()
    if (!this.errors.hasErrors()) {
      this.cpu.reset()
    }
  }

  /**
   * Translate a high-level source language into assembly source.
   *
   * @param sourceText - High-level source code to translate.
   * @param language - Optional high-level language to use. The default is
   *   `pseudocode`.
   *
   * @returns The translated assembly source code.
   */
  public translate(
    sourceText: string,
    language: 'minilanguage' | 'pseudocode' = 'pseudocode'
  ): string {
    return language === 'minilanguage'
      ? this.extended
        ? new ExtendedMiniLanguageParser(sourceText, this.errors).parse()
        : new SimpleMiniLanguageParser(sourceText, this.errors).parse()
      : this.extended
        ? new ExtendedPseudocodeParser(sourceText, this.errors).parse()
        : new PseudocodeParser(sourceText, this.errors).parse()
  }

  /**
   * Translate a high-level source language into assembly source, assemble it
   * into shared memory, and reset the CPU after success.
   *
   * @param sourceText - High-level source code to translate.
   * @param language - Optional high-level language to use. The default is
   *   `pseudocode`.
   * @param clear - Optional; whether to clear the memory and restore the
   *   reserved words at the top of the address space.
   */
  public translateAndAssemble(
    sourceText: string,
    language: 'minilanguage' | 'pseudocode' = 'pseudocode',
    clear: boolean = true
  ): void {
    this.assemble(this.translate(sourceText, language), clear)
  }

  // CPU ///////////////////////////////////////////////////////////////////////

  /**
   * Register an observer for machine display and execution updates.
   *
   * @param observer - Observer to notify of machine updates.
   */
  public registerObserver(observer: CpuObserver): void {
    this.cpu.registerObserver(observer)
  }

  /**
   * Execute one complete CPU instruction.
   *
   * @see {@link DetailedCpu#step}
   */
  public step(): void {
    this.cpu.step()
  }

  /**
   * Executes the next stage of instruction fetch, decode, or execution.
   *
   * @see {@link DetailedCpu#executeMicroStep}
   */
  public microStep(): void {
    this.cpu.executeMicroStep()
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
    this.cpu.extendedMode = this.extended
    this.cpu.run()
  }

  /**
   * Restore registers, flags, display state, and recorded errors to their
   * initial values.
   *
   * @see {@link DetailedCpu#reset}
   */
  public reset(): void {
    this.cpu.reset()
    this.errors.clear()
  }
}
