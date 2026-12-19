/**
 * Stores a signed 16-bit CPU register value.
 */
export class Register {
  /**
   * Current signed 16-bit value of the register.
   */
  declare private _value: number

  /**
   * Initializes the register to zero.
   */
  constructor() {
    this.value = 0
  }

  /**
   * Gets or sets the signed 16-bit register value.
   */
  get value(): number {
    return this._value
  }

  set value(newValue: number) {
    const unsignedValue = ((newValue % 65536) + 65536) % 65536
    this._value = unsignedValue >= 32768 ? unsignedValue - 65536 : unsignedValue
  }

  /**
   * Increments the register with 16-bit wraparound.
   *
   * @param incrementBy - Amount to add to the register.
   */
  increment(incrementBy: number): void {
    this.value = this.value + incrementBy
  }

  /**
   * Decrements the register with 16-bit wraparound.
   *
   * @param decrementBy - Amount to subtract from the register.
   */
  decrement(decrementBy: number): void {
    this.value = this.value - decrementBy
  }
}
