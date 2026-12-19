import { describe, expect, it, vi } from 'vitest'
import { sharedMemory, Memory, MemoryObserver } from './speicher.js'

describe('Memory', (): void => {
  it('initializes the entire memory and reserved words', (): void => {
    const speicher = new Memory()

    expect(speicher.memory).toHaveLength(65536)
    expect(
      speicher.memory.slice(0, 65534).every((wert): boolean => wert === 0)
    ).toBe(true)
    expect(speicher.getSignedWord(0)).toBe(0)
    expect(speicher.getSignedWord(65533)).toBe(0)
    expect(speicher.getSignedWord(65534)).toBe(-1)
    expect(speicher.getSignedWord(65535)).toBe(-1)
    expect(speicher.changedAddress).toBe(-1)
  })

  it('sets and returns signed and unsigned values', (): void => {
    const speicher = new Memory()

    speicher.setWord(10, -32768)
    speicher.setWord(11, -1)
    speicher.setWord(12, 32767)

    expect(speicher.getSignedWord(10)).toBe(-32768)
    expect(speicher.getUnsignedWord(10)).toBe(32768)
    expect(speicher.getSignedWord(11)).toBe(-1)
    expect(speicher.getUnsignedWord(11)).toBe(65535)
    expect(speicher.getSignedWord(12)).toBe(32767)
    expect(speicher.getUnsignedWord(12)).toBe(32767)
  })

  it('converts unsigned 16-bit values when writing', (): void => {
    const speicher = new Memory()

    speicher.setWord(20, 32768)
    speicher.setWord(21, 65535)

    expect(speicher.getSignedWord(20)).toBe(-32768)
    expect(speicher.getUnsignedWord(20)).toBe(32768)
    expect(speicher.getSignedWord(21)).toBe(-1)
    expect(speicher.getUnsignedWord(21)).toBe(65535)
  })

  it('treats negative addresses as addition of 65536', (): void => {
    const speicher = new Memory()

    speicher.setWord(-1, 123)
    speicher.setWord(-2, -456)

    expect(speicher.getSignedWord(-1)).toBe(123)
    expect(speicher.getSignedWord(65535)).toBe(123)
    expect(speicher.getSignedWord(-2)).toBe(-456)
    expect(speicher.getSignedWord(65534)).toBe(-456)
  })

  it('reports the last changed address to all observers', (): void => {
    const speicher = new Memory()
    const erster: MemoryObserver = {
      onMemoryChanged: vi.fn()
    }
    const zweiter: MemoryObserver = {
      onMemoryChanged: vi.fn()
    }

    speicher.registerObserver(erster)
    speicher.registerObserver(zweiter)
    speicher.setWord(42, 99)

    expect(erster.onMemoryChanged).toHaveBeenCalledOnce()
    expect(erster.onMemoryChanged).toHaveBeenLastCalledWith(42)
    expect(zweiter.onMemoryChanged).toHaveBeenCalledOnce()
    expect(zweiter.onMemoryChanged).toHaveBeenLastCalledWith(42)

    speicher.notifyObservers()
    expect(erster.onMemoryChanged).toHaveBeenCalledTimes(2)
    expect(erster.onMemoryChanged).toHaveBeenLastCalledWith(42)
  })

  it('clears all words and restores the reserved words', (): void => {
    const speicher = new Memory()
    const beobachter: MemoryObserver = {
      onMemoryChanged: vi.fn()
    }
    speicher.setWord(100, 123)
    speicher.registerObserver(beobachter)

    speicher.clearMemory()

    expect(speicher.getSignedWord(100)).toBe(0)
    expect(speicher.getSignedWord(65534)).toBe(-1)
    expect(speicher.getSignedWord(65535)).toBe(-1)
    expect(speicher.changedAddress).toBe(-1)
    expect(beobachter.onMemoryChanged).toHaveBeenCalledOnce()
    expect(beobachter.onMemoryChanged).toHaveBeenCalledWith(-1)
  })

  it('returns the shared memory instance', (): void => {
    expect(Memory.getMemory()).toBe(sharedMemory)
  })
})
