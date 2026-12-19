/**
 * Stores a signed 16-bit CPU register value.
 */
export class Register {
  /**
   * Current signed 16-bit value of the register.
   */
  declare value: number

  /**
   * Initializes the register to zero.
   */
  constructor() {
    this.value = 0
  }

  /**
   * Returns the current signed register value.
   *
   * @returns The current signed 16-bit register value.
   */
  getValue(): number {
    return this.value
  }

  /**
   * Sets the register, wrapping the value into the signed 16-bit range.
   *
   * @param newValue - Value to store before signed 16-bit wrapping.
   */
  setValue(newValue: number): void {
    const unsignedValue = ((newValue % 65536) + 65536) % 65536
    this.value = unsignedValue >= 32768 ? unsignedValue - 65536 : unsignedValue
  }

  /**
   * Increments the register with 16-bit wraparound.
   *
   * @param incrementBy - Amount to add to the register.
   */
  increment(incrementBy: number): void {
    this.setValue(this.value + incrementBy)
  }

  /**
   * Decrements the register with 16-bit wraparound.
   *
   * @param decrementBy - Amount to subtract from the register.
   */
  decrement(decrementBy: number): void {
    this.setValue(this.value - decrementBy)
  }
}
