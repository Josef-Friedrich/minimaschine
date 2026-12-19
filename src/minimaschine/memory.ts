/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Speicher.js
 */

/**
 * Receives notifications when a memory word changes.
 */
export interface MemoryObserver {
  /**
   * Reports the address of the memory word that changed.
   *
   * @param address - Address of the changed memory word.
   */
  onMemoryChanged(address: number): void
}

/**
 * Stores the machine's 65,536 signed 16-bit words and notifies observers.
 */
export class Memory {
  /**
   * The machine's 65,536 signed 16-bit memory words.
   */
  declare memory: number[]

  /**
   * Observers registered to receive memory change notifications.
   */
  declare observers: MemoryObserver[]

  /**
   * Address of the most recently changed word, or -1 if none has changed.
   */
  declare changedAddress: number

  /**
   * Creates and clears the machine memory.
   */
  constructor() {
    this.memory = []
    this.observers = []
    this.changedAddress = -1
    this.clearMemory()
  }

  /**
   * Registers an observer for memory change notifications.
   *
   * @param observer - Observer to register.
   */
  registerObserver(observer: MemoryObserver): void {
    this.observers.push(observer)
  }

  /**
   * Notifies every registered observer about the most recent changed address.
   */
  notifyObservers(): void {
    for (const observer of this.observers) {
      observer.onMemoryChanged(this.changedAddress)
    }
  }

  /**
   * Clears memory and restores the reserved words at the top of the address
   * space.
   */
  clearMemory(): void {
    for (let i = 0; i < 65536; i++) {
      this.memory[i] = 0
    }
    this.memory[65535] = -1
    this.memory[65534] = -1
    this.changedAddress = -1
    this.notifyObservers()
  }

  /**
   * Writes a signed or unsigned 16-bit value to the given address.
   *
   * @param address - Address at which to write the word.
   * @param value - Signed or unsigned 16-bit value to write.
   */
  setWord(address: number, value: number): void {
    if (value > 32767) {
      value -= 65536
    }
    if (address < 0) {
      address += 65536
    }
    this.memory[address] = value
    this.changedAddress = address
    this.notifyObservers()
  }

  /**
   * Reads a memory word as an unsigned 16-bit value.
   *
   * @param address - Address from which to read the word.
   *
   * @returns The word as an unsigned value from 0 to 65,535.
   */
  getUnsignedWord(address: number): number {
    let value = this.getSignedWord(address)
    if (value < 0) {
      value += 65536
    }
    return value
  }

  /**
   * Reads a memory word as a signed 16-bit value.
   *
   * @param address - Address from which to read the word.
   *
   * @returns The word as a signed value from -32,768 to 32,767.
   */
  getSignedWord(address: number): number {
    if (address < 0) {
      address += 65536
    }
    return this.memory[address]
  }

  /**
   * Returns the shared machine memory instance.
   *
   * @returns The shared memory instance.
   */
  static getMemory(): Memory {
    return sharedMemory
  }
}

/**
 * Shared memory instance used by the machine.
 */
export const sharedMemory = new Memory()
