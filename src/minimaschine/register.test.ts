import { describe, expect, it } from 'vitest'

import { Register } from './register.js'

describe('Register', (): void => {
  it('initializes to zero and returns its value', (): void => {
    const register = new Register()

    expect(register.getValue()).toBe(0)
  })

  it('stores values inside the signed 16-bit range', (): void => {
    const register = new Register()

    register.setValue(-32768)
    expect(register.getValue()).toBe(-32768)

    register.setValue(32767)
    expect(register.getValue()).toBe(32767)
  })

  it('wraps values outside the signed 16-bit range', (): void => {
    const register = new Register()

    register.setValue(32768)
    expect(register.getValue()).toBe(-32768)

    register.setValue(65535)
    expect(register.getValue()).toBe(-1)

    register.setValue(-32769)
    expect(register.getValue()).toBe(32767)
  })

  it.each([
    [65536, 0],
    [65537, 1],
    [131071, -1],
    [131072, 0],
    [-65536, 0],
    [-65537, -1],
    [-131071, 1],
    [-131073, -1],
    [2147483647, -1],
    [2147483648, 0],
    [-2147483647, 1],
    [-2147483648, 0],
    [-2147483649, -1],
    [Number.MAX_SAFE_INTEGER, -1],
    [-Number.MAX_SAFE_INTEGER, 1]
  ])('wraps the large value %i to %i', (value, expected): void => {
    const register = new Register()

    register.setValue(value)

    expect(register.getValue()).toBe(expected)
  })

  it('increments with signed 16-bit wraparound', (): void => {
    const register = new Register()

    register.setValue(32767)
    register.increment(1)
    expect(register.getValue()).toBe(-32768)

    register.increment(-1)
    expect(register.getValue()).toBe(32767)
  })

  it('decrements with signed 16-bit wraparound', (): void => {
    const register = new Register()

    register.setValue(-32768)
    register.decrement(1)
    expect(register.getValue()).toBe(32767)

    register.decrement(-1)
    expect(register.getValue()).toBe(-32768)
  })

  it('wraps increments and decrements larger than 16 bits', (): void => {
    const register = new Register()

    register.setValue(1)
    register.increment(65536)
    expect(register.getValue()).toBe(1)

    register.decrement(65537)
    expect(register.getValue()).toBe(0)
  })

  it.each([
    [32767, 65537, -32768],
    [-32768, -65537, 32767],
    [32766, 131073, 32767],
    [-32767, -131073, -32768]
  ])(
    'increments from %i by %i across multiple wraparounds',
    (initial, incrementBy, expected): void => {
      const register = new Register()

      register.setValue(initial)
      register.increment(incrementBy)

      expect(register.getValue()).toBe(expected)
    }
  )

  it('wraps decrements across multiple 16-bit cycles', (): void => {
    const register = new Register()

    register.setValue(100)
    register.decrement(131073)
    expect(register.getValue()).toBe(99)

    register.setValue(-100)
    register.decrement(-131073)
    expect(register.getValue()).toBe(-99)
  })

  it('wraps increments and decrements with maximum safe integers', (): void => {
    const register = new Register()

    register.setValue(0)
    register.increment(Number.MAX_SAFE_INTEGER)
    expect(register.getValue()).toBe(-1)

    register.setValue(0)
    register.decrement(Number.MAX_SAFE_INTEGER)
    expect(register.getValue()).toBe(1)
  })
})
