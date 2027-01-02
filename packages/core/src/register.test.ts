import { describe, expect, it } from 'vitest'

import { Register } from './register.js'

describe('Register', (): void => {
  it('initializes to zero and returns its value', (): void => {
    const register = new Register()

    expect(register.value).toBe(0)
  })

  it('stores values inside the signed 16-bit range', (): void => {
    const register = new Register()

    register.value = -32768
    expect(register.value).toBe(-32768)

    register.value = 32767
    expect(register.value).toBe(32767)
  })

  it('wraps values outside the signed 16-bit range', (): void => {
    const register = new Register()

    register.value = 32768
    expect(register.value).toBe(-32768)

    register.value = 65535
    expect(register.value).toBe(-1)

    register.value = -32769
    expect(register.value).toBe(32767)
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

    register.value = value

    expect(register.value).toBe(expected)
  })

  it('increments with signed 16-bit wraparound', (): void => {
    const register = new Register()

    register.value = 32767
    register.increment(1)
    expect(register.value).toBe(-32768)

    register.increment(-1)
    expect(register.value).toBe(32767)
  })

  it('decrements with signed 16-bit wraparound', (): void => {
    const register = new Register()

    register.value = -32768
    register.decrement(1)
    expect(register.value).toBe(32767)

    register.decrement(-1)
    expect(register.value).toBe(-32768)
  })

  it('wraps increments and decrements larger than 16 bits', (): void => {
    const register = new Register()

    register.value = 1
    register.increment(65536)
    expect(register.value).toBe(1)

    register.decrement(65537)
    expect(register.value).toBe(0)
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

      register.value = initial
      register.increment(incrementBy)

      expect(register.value).toBe(expected)
    }
  )

  it('wraps decrements across multiple 16-bit cycles', (): void => {
    const register = new Register()

    register.value = 100
    register.decrement(131073)
    expect(register.value).toBe(99)

    register.value = -100
    register.decrement(-131073)
    expect(register.value).toBe(-99)
  })

  it('wraps increments and decrements with maximum safe integers', (): void => {
    const register = new Register()

    register.value = 0
    register.increment(Number.MAX_SAFE_INTEGER)
    expect(register.value).toBe(-1)

    register.value = 0
    register.decrement(Number.MAX_SAFE_INTEGER)
    expect(register.value).toBe(1)
  })
})
