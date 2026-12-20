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
