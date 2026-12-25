import { Parser, Scanner } from './assembly.js'
import { DetailedCpu } from './cpu.js'
import { ErrorManager } from './error-manager.js'
import { Memory } from './memory.js'

export class MiniMaschine {
  private memory: Memory

  private errors: ErrorManager

  private cpu: DetailedCpu

  constructor() {
    this.memory = new Memory()
    this.errors = new ErrorManager()
    this.cpu = new DetailedCpu(this.memory)
  }

  /**
   * @param source - Source code in the Minimaschine assembly language.
   */
  public parse(source: string): void {
    new Parser(new Scanner(source), this.memory, this.errors, false).parse()
  }

  /**
   * @param source - Source code in the Minimaschine assembly language.
   */
  public run(source?: string): void {
    if (source != null) {
      this.parse(source)
    }
    this.cpu.run()
  }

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
}
