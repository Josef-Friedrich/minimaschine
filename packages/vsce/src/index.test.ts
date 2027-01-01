import { describe, expect, it } from 'vitest'

import { DetailedCpu, ErrorManager, Memory, Parser, Scanner } from './index.js'

describe('Library entry point', (): void => {
  it('exports the assembler and CPU APIs for executing a program', (): void => {
    const memory = new Memory()
    const errors = new ErrorManager()
    new Parser(new Scanner('LOADI 42\nHALT'), memory, errors, false).parse()

    expect(errors.hasErrors()).toBe(false)

    const cpu = new DetailedCpu(memory)
    cpu.step()

    expect(cpu.accumulator.value).toBe(42)
  })
})
