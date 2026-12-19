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
   */
  onMemoryChanged(address: number): void
}

/**
 * Stores the machine's 65,536 signed 16-bit words and notifies observers.
 */
export class Memory {
  declare memory: number[]

  declare observers: MemoryObserver[]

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
   */
  getSignedWord(address: number): number {
    if (address < 0) {
      address += 65536
    }
    return this.memory[address]
  }

  /**
   * Returns the shared machine memory instance.
   */
  static getMemory(): Memory {
    return sharedMemory
  }
}

/**
 * Shared memory instance used by the machine.
 */
export const sharedMemory = new Memory()
