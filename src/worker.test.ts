import { Worker } from 'node:worker_threads'

import { afterEach, describe, expect, it } from 'vitest'

import type { CpuDisplayUpdate } from './minimaschine/cpu.js'

type WorkerRequest =
  | { type: 'state' }
  | { type: 'assemble'; source: string; keep: boolean }
  | {
      type: 'translate'
      source: string
      showOnly: boolean
      language?: 'minilanguage' | 'pseudocode'
    }
  | { type: 'run' | 'step' | 'micro' | 'reset' }
  | { type: 'detail' | 'extended'; value: boolean }
  | { type: 'format'; value: number }
  | { type: 'limit'; value: number }
  | { type: 'write'; address: number; value: number }
type WorkerResult = {
  state: {
    memory: number[]
    display?: CpuDisplayUpdate
    enabled: boolean
    extended: boolean
    format: number
  }
  error?: { message: string; line: number; column: number }
  text?: string
  runtimeError?: string
}
type WorkerResponse = { id: number; result?: WorkerResult; error?: string }
type PendingRequest = {
  resolve: (result: WorkerResult) => void
  reject: (error: Error) => void
}

const workers = new Set<Worker>()

afterEach(async (): Promise<void> => {
  await Promise.all([...workers].map((worker: Worker) => worker.terminate()))
  workers.clear()
})

function machine(): (message: WorkerRequest) => Promise<WorkerResult> {
  const worker = new Worker(new URL('../dist/worker.js', import.meta.url))
  workers.add(worker)
  let id = 0
  const pending = new Map<number, PendingRequest>()
  worker.on('message', (message: WorkerResponse): void => {
    const request = pending.get(message.id)
    if (!request) {
      return
    }
    pending.delete(message.id)
    if (message.error) {
      request.reject(new Error(message.error))
    } else if (message.result) {
      request.resolve(message.result)
    } else {
      request.reject(new Error('Ungültige Antwort des Maschinenprozesses'))
    }
  })
  worker.on('error', (error: Error): void => {
    for (const request of pending.values()) {
      request.reject(error)
    }
    pending.clear()
  })
  return (message: WorkerRequest): Promise<WorkerResult> =>
    new Promise<WorkerResult>(
      (
        resolve: (result: WorkerResult) => void,
        reject: (error: Error) => void
      ): void => {
        const requestId = ++id
        pending.set(requestId, { resolve, reject })
        worker.postMessage({ ...message, id: requestId })
      }
    )
}

describe('Machine process', (): void => {
  describe('Assembly and translation', (): void => {
    it('clears or preserves the remaining memory when assembling', async (): Promise<void> => {
      const send = machine()
      await send({ type: 'write', address: 100, value: 42 })
      let result = await send({
        type: 'assemble',
        source: 'LOADI 7\nSTORE 20\nHALT\n',
        keep: true
      })
      expect(result.error).toBeUndefined()
      expect(result.state.memory[100]).toBe(42)
      expect(result.state.memory.slice(0, 6)).toEqual([532, 7, 277, 20, 99, 0])
      result = await send({ type: 'assemble', source: 'HALT\n', keep: false })
      expect(result.state.memory[100]).toBe(0)
      expect(result.state.memory[65535]).toBe(-1)
    })

    it('shows pseudocode without memory changes and loads translations', async (): Promise<void> => {
      const send = machine()
      const source = 'programm Test\nvar x: GANZZAHL\nx = 7\nendeprogramm\n'
      await send({ type: 'write', address: 100, value: 42 })
      const preview = await send({ type: 'translate', source, showOnly: true })
      expect(preview.error).toBeUndefined()
      expect(preview.text).toBeTruthy()
      expect(preview.text).toMatch(/LOADI\s+7/)
      expect(preview.state.memory[100]).toBe(42)
      const loaded = await send({ type: 'translate', source, showOnly: false })
      expect(loaded.error).toBeUndefined()
      expect(loaded.state.memory[100]).toBe(0)
      const result = await send({ type: 'run' })
      expect(result.state.memory[6]).toBe(7)
      expect(result.state.enabled).toBe(false)
    })

    it('translates simple and extended Minisprache programs', async (): Promise<void> => {
      const send = machine()
      const source = 'PROGRAM Demo;\nVAR a;\nBEGIN\na := 7;\nEND Demo.'
      const preview = await send({
        type: 'translate',
        source,
        showOnly: true,
        language: 'minilanguage'
      })
      expect(preview.error).toBeUndefined()
      expect(preview.text).toMatch(/LOADI\s+7/)
      expect(preview.state.memory[100]).toBe(0)
      const invalid = await send({
        type: 'translate',
        source: 'PROGRAM Demo;\nVAR a;\nBEGIN\na := ;\nEND Demo.',
        showOnly: true,
        language: 'minilanguage'
      })
      expect(invalid.error?.line).toBe(4)
      expect(invalid.error?.message).toMatch(/erwartet/)
      expect(Number.isInteger(invalid.error?.column)).toBe(true)

      const loaded = await send({
        type: 'translate',
        source,
        showOnly: false,
        language: 'minilanguage'
      })
      expect(loaded.error).toBeUndefined()
      expect((await send({ type: 'run' })).state.memory[6]).toBe(7)

      await send({ type: 'extended', value: true })
      const extended = await send({
        type: 'translate',
        source: 'PROGRAM Demo;\nVAR a[2];\nBEGIN\na[0] := 9;\nEND Demo.',
        showOnly: true,
        language: 'minilanguage'
      })
      expect(extended.error).toBeUndefined()
      expect(extended.text).toMatch(/LOADI\s+9/)
    })

    it('reports invalid input with line and column numbers', async (): Promise<void> => {
      const send = machine()
      const invalid = await send({
        type: 'assemble',
        source: 'HALT\nQUATSCH\n',
        keep: false
      })
      expect(invalid.error).toBeTruthy()
      expect(invalid.error?.message).toMatch(/gültiger Befehl/)
      expect(invalid.error?.line).toBe(2)
      expect(Number.isInteger(invalid.error?.column)).toBe(true)
      const badData = await send({
        type: 'assemble',
        source: 'WORD ?\n',
        keep: false
      })
      expect(badData.error).toBeTruthy()
      expect(badData.error?.message).toMatch(/Zahl erwartet/)
      const translated = await send({
        type: 'translate',
        source: 'programm Test\nendeprogramm\n// Kommentar ohne Zeilenumbruch',
        showOnly: true
      })
      expect(translated.error).toBeUndefined()
      expect(translated.text).toBeTruthy()
      expect(translated.text).toMatch(/HALT/)
    })
  })

  describe('Execution and rendering', (): void => {
    it('uses the same state for steps, memory changes, and rendering', async (): Promise<void> => {
      const send = machine()
      await send({
        type: 'assemble',
        source: 'LOADI 7\nSTORE 20\nHALT\n',
        keep: false
      })
      const micro = await send({ type: 'micro' })
      expect(micro.state.display).toBeTruthy()
      expect(micro.state.display?.microStep).toBeTruthy()
      const step = await send({ type: 'step' })
      expect(step.state.display).toBeTruthy()
      expect(step.state.display?.ac).toBe('7')
      const stored = await send({ type: 'step' })
      expect(stored.state.memory[20]).toBe(7)
      const formatted = await send({ type: 'format', value: 2 })
      expect(formatted.state.format).toBe(2)
      const write = await send({ type: 'write', address: 20, value: 65535 })
      expect(write.state.memory[20]).toBe(-1)
      await expect(
        send({ type: 'write', address: 65536, value: 0 })
      ).rejects.toThrow(/Adresse/)
    })

    it('reports runtime limit exceeded for infinite loops', async (): Promise<void> => {
      const send = machine()
      await send({ type: 'assemble', source: 'JMP 0\n', keep: false })
      await send({ type: 'limit', value: 0.01 })
      const stopped = await send({ type: 'run' })
      expect(stopped.runtimeError).toBeTruthy()
      expect(stopped.runtimeError).toMatch(/Zeitüberschreitung/)
    })

    it('supports stack addressing in extended microstep mode', async (): Promise<void> => {
      const send = machine()
      await send({ type: 'extended', value: true })
      const invalid = await send({
        type: 'translate',
        source: 'ungültig',
        showOnly: true
      })
      expect(invalid.error).toBeTruthy()
      expect(invalid.error?.message).toMatch(/programm/)
      expect(invalid.error?.line).toBe(1)
      expect(Number.isInteger(invalid.error?.column)).toBe(true)
      const assembled = await send({
        type: 'assemble',
        source: 'LOAD 0(SP)\nHALT\n',
        keep: false
      })
      expect(assembled.error).toBeUndefined()
      await send({ type: 'micro' })
      const result = await send({ type: 'micro' })
      expect(result.state.extended).toBe(true)
    })

    it('switches the CPU view at the start of an instruction without executing it', async (): Promise<void> => {
      const send = machine()
      await send({ type: 'assemble', source: 'LOADI 7\nHALT\n', keep: false })
      const switched = await send({ type: 'detail', value: false })
      expect(switched.state.display).toBeTruthy()
      expect(switched.state.display?.ac).toBe('0')
      expect(switched.state.display?.pc).toBe('0')
      const stepped = await send({ type: 'step' })
      expect(stepped.state.display).toBeTruthy()
      expect(stepped.state.display?.ac).toBe('7')
    })
  })
})
