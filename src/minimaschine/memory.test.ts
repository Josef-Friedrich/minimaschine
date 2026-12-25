import { describe, expect, it, vi } from 'vitest'

import { sharedMemory, Memory, MemoryObserver } from './memory.js'

describe('Memory', (): void => {
  it('initializes the entire memory and reserved words', (): void => {
    const memory = new Memory()

    expect(memory.memory).toHaveLength(65536)
    expect(
      memory.memory.slice(0, 65534).every((wert): boolean => wert === 0)
    ).toBe(true)
    expect(memory.getSignedWord(0)).toBe(0)
    expect(memory.getSignedWord(65533)).toBe(0)
    expect(memory.getSignedWord(65534)).toBe(-1)
    expect(memory.getSignedWord(65535)).toBe(-1)
    expect(memory.changedAddress).toBe(-1)
  })

  it('sets and returns signed and unsigned values', (): void => {
    const memory = new Memory()

    memory.setWord(10, -32768)
    memory.setWord(11, -1)
    memory.setWord(12, 32767)

    expect(memory.getSignedWord(10)).toBe(-32768)
    expect(memory.getUnsignedWord(10)).toBe(32768)
    expect(memory.getSignedWord(11)).toBe(-1)
    expect(memory.getUnsignedWord(11)).toBe(65535)
    expect(memory.getSignedWord(12)).toBe(32767)
    expect(memory.getUnsignedWord(12)).toBe(32767)
  })

  it('converts unsigned 16-bit values when writing', (): void => {
    const memory = new Memory()

    memory.setWord(20, 32768)
    memory.setWord(21, 65535)

    expect(memory.getSignedWord(20)).toBe(-32768)
    expect(memory.getUnsignedWord(20)).toBe(32768)
    expect(memory.getSignedWord(21)).toBe(-1)
    expect(memory.getUnsignedWord(21)).toBe(65535)
  })

  it('treats negative addresses as addition of 65536', (): void => {
    const memory = new Memory()

    memory.setWord(-1, 123)
    memory.setWord(-2, -456)

    expect(memory.getSignedWord(-1)).toBe(123)
    expect(memory.getSignedWord(65535)).toBe(123)
    expect(memory.getSignedWord(-2)).toBe(-456)
    expect(memory.getSignedWord(65534)).toBe(-456)
  })

  it('throws for addresses outside the addressable range', (): void => {
    const memory = new Memory()

    expect(() => memory.getSignedWord(65536)).toThrow(
      'Address is outside of the allowed range from 0-65535'
    )
    expect(() => memory.setWord(-65536 - 1, 0)).toThrow(
      'Address is outside of the allowed range from 0-65535'
    )
  })

  it('throws for non-integer addresses', (): void => {
    const memory = new Memory()

    expect(() => memory.getSignedWord(1.5)).toThrow(
      'Address must be an integer'
    )
    expect(() => memory.setWord(Number.NaN, 0)).toThrow(
      'Address must be an integer'
    )
  })

  it('throws for invalid word values', (): void => {
    const memory = new Memory()

    expect(() => memory.setWord(42, -32769)).toThrow(
      'Value is outside the allowed range from -32768 to 65535'
    )
    expect(() => memory.setWord(42, 65536)).toThrow(
      'Value is outside the allowed range from -32768 to 65535'
    )
    expect(() => memory.setWord(42, 1.5)).toThrow(
      'Value must be an integer'
    )
    expect(() => memory.setWord(42, Number.NaN)).toThrow(
      'Value must be an integer'
    )
  })

  it('sets multiple words', (): void => {
    const memory = new Memory()

    memory.setWords({ 10: -32768, 11: 65535, [-1]: 123 })

    expect(memory.getSignedWord(10)).toBe(-32768)
    expect(memory.getUnsignedWord(11)).toBe(65535)
    expect(memory.getSignedWord(65535)).toBe(123)
  })

  it('does not partially write invalid word maps', (): void => {
    const memory = new Memory()

    memory.setWord(10, 99)

    expect(() => memory.setWords({ 11: 1, 65536: 2 })).toThrow(
      'Address is outside of the allowed range from 0-65535'
    )
    expect(memory.getSignedWord(10)).toBe(99)
    expect(memory.getSignedWord(11)).toBe(0)
  })

  it('gets multiple words as signed values', (): void => {
    const memory = new Memory()
    memory.setWords({ 10: -32768, 11: -1, 12: 32767 })

    expect(memory.getSignedWords([10, 11, 12, -1])).toEqual([
      -32768,
      -1,
      32767,
      -1
    ])
  })

  it('gets multiple words as unsigned values', (): void => {
    const memory = new Memory()
    memory.setWords({ 10: 32768, 11: -1, 12: 32767 })

    expect(memory.getUnsignedWords([10, 11, 12, -1])).toEqual([
      32768,
      65535,
      32767,
      65535
    ])
  })

  it('throws for invalid addresses in word lists', (): void => {
    const memory = new Memory()

    expect(() => memory.getSignedWords([0, 65536])).toThrow(
      'Address is outside of the allowed range from 0-65535'
    )
    expect(() => memory.getUnsignedWords([0, 1.5])).toThrow(
      'Address must be an integer'
    )
  })

  it('reports the last changed address to all observers', (): void => {
    const memory = new Memory()
    const first: MemoryObserver = {
      onMemoryChanged: vi.fn<(address: number) => void>()
    }
    const second: MemoryObserver = {
      onMemoryChanged: vi.fn<(address: number) => void>()
    }

    memory.registerObserver(first)
    memory.registerObserver(second)
    memory.setWord(42, 99)

    expect(first.onMemoryChanged).toHaveBeenCalledOnce()
    expect(first.onMemoryChanged).toHaveBeenLastCalledWith(42)
    expect(second.onMemoryChanged).toHaveBeenCalledOnce()
    expect(second.onMemoryChanged).toHaveBeenLastCalledWith(42)

    // @ts-expect-error
    memory.notifyObservers()
    expect(first.onMemoryChanged).toHaveBeenCalledTimes(2)
    expect(first.onMemoryChanged).toHaveBeenLastCalledWith(42)
  })

  it('clears all words and restores the reserved words', (): void => {
    const memory = new Memory()
    const observer: MemoryObserver = {
      onMemoryChanged: vi.fn<(address: number) => void>()
    }
    memory.setWord(100, 123)
    memory.registerObserver(observer)

    memory.clearMemory()

    expect(memory.getSignedWord(100)).toBe(0)
    expect(memory.getSignedWord(65534)).toBe(-1)
    expect(memory.getSignedWord(65535)).toBe(-1)
    expect(memory.changedAddress).toBe(-1)
    expect(observer.onMemoryChanged).toHaveBeenCalledOnce()
    expect(observer.onMemoryChanged).toHaveBeenCalledWith(-1)
  })

  it('returns the shared memory instance', (): void => {
    expect(Memory.getMemory()).toBe(sharedMemory)
  })
})
