import { beforeEach } from 'node:test'

import { describe, expect, it, test } from 'vitest'

import { MiniMaschine } from './index.js'

describe('class: MiniMaschine', (): void => {
  it('getter: accumulator', (): void => {
    const machine = new MiniMaschine()

    machine.run('LOADI 42\nHALT')
    expect(machine.accumulator).toBe(42)
  })

  it('reads signed and unsigned memory words', (): void => {
    const machine = new MiniMaschine()

    machine.setMemoryWord(10, 65535)

    expect(machine.getSignedMemoryWord(10)).toBe(-1)
    expect(machine.getUnsignedMemoryWord(10)).toBe(65535)
  })
})

describe('Test each assembly instructions', () => {
  const machine = new MiniMaschine()

  beforeEach(() => {
    machine.reset()
  })

  test('LOAD', () => {
    machine.assemble('LOAD 100\nHOLD')
    machine.setMemoryWord(100, 42)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('LOADI', () => {
    machine.run('LOADI 42\nHOLD')
    expect(machine.accumulator).toBe(42)
  })

  test('STORE', () => {
    machine.run('LOADI 42\nSTORE 100\nHOLD')
    expect(machine.getSignedMemoryWord(100)).toBe(42)
  })

  test('ADD', () => {
    machine.assemble('LOADI 23\nADD 100\nHOLD')
    machine.setMemoryWord(100, 19)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('SUB', () => {
    machine.assemble('LOADI 23\nSUB 100\nHOLD')
    machine.setMemoryWord(100, -19)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('MUL', () => {
    machine.assemble('LOADI 21\nMUL 100\nHOLD')
    machine.setMemoryWord(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('DIV', () => {
    machine.assemble('LOADI 84\nDIV 100\nHOLD')
    machine.setMemoryWord(100, 2)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })

  test('MOD', () => {
    machine.assemble('LOADI 42\nMOD 100\nHOLD')
    machine.setMemoryWord(100, 100)
    machine.run()
    expect(machine.accumulator).toBe(42)
  })
})
