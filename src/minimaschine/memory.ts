/**
 * @module
 *
 * Implements machine memory and notifies observers when stored words change.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Speicher.js
 */

/**
 * Receives notifications when a memory word changes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/SpeicherBeobachter.java#L3|Original Java source code}
 */
export interface MemoryObserver {
  /**
   * Reports the address of the memory word that changed.
   *
   * @param address - Address of the changed memory word.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/SpeicherBeobachter.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L18|Original Javascript source code}
   */
  onMemoryChanged(address: number): void
}

/**
 * Stores the machine's 65,536 signed 16-bit words and notifies observers.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L4|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L9|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L5|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L12|Original Javascript source code}
   */
  registerObserver(observer: MemoryObserver): void {
    this.observers.push(observer)
  }

  /**
   * Notifies every registered observer about the most recent changed address.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L31|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L16|Original Javascript source code}
   */
  notifyObservers(): void {
    for (const observer of this.observers) {
      observer.onMemoryChanged(this.changedAddress)
    }
  }

  /**
   * Clears memory and restores the reserved words at the top of the address
   * space.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L37|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L22|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L47|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L31|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L61|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L43|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L70|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L51|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L58|Original Javascript source code}
   */
  static getMemory(): Memory {
    return sharedMemory
  }
}

/**
 * Shared memory instance used by the machine.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Speicher.java#L9|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Speicher.js#L63|Original Javascript source code}
 */
export const sharedMemory = new Memory()
