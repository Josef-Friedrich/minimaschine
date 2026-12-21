/**
 * @module
 *
 * Implements a signed 16-bit CPU register with wraparound arithmetic.
 */

/**
 * Stores a signed 16-bit CPU register value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Register.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L4|Original Javascript source code}
 */
export class Register {
  /**
   * Current signed 16-bit value of the register.
   */
  declare private _value: number

  /**
   * Initializes the register to zero.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L5|Original Javascript source code}
   */
  constructor() {
    this.value = 0
  }

  /**
   * Gets or sets the signed 16-bit register value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Register.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L9|Original Javascript source code}
   */
  get value(): number {
    return this._value
  }

  /**
   * Sets the register to a signed 16-bit value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Register.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L13|Original Javascript source code}
   */
  set value(newValue: number) {
    const unsignedValue = ((newValue % 65536) + 65536) % 65536
    this._value = unsignedValue >= 32768 ? unsignedValue - 65536 : unsignedValue
  }

  /**
   * Increments the register with 16-bit wraparound.
   *
   * @param incrementBy - Amount to add to the register.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Register.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L23|Original Javascript source code}
   */
  increment(incrementBy: number): void {
    this.value = this.value + incrementBy
  }

  /**
   * Decrements the register with 16-bit wraparound.
   *
   * @param decrementBy - Amount to subtract from the register.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Register.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L30|Original Javascript source code}
   */
  decrement(decrementBy: number): void {
    this.value = this.value - decrementBy
  }
}
