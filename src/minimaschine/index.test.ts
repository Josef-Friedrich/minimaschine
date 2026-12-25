import { describe, expect, it } from 'vitest'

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
