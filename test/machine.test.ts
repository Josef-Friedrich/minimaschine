'use strict'
export {}

import { test, type TestContext } from 'node:test'
import * as assert from 'node:assert/strict'
import * as path from 'node:path'
import { Worker } from 'node:worker_threads'

type WorkerRequest =
  | { type: 'state' }
  | { type: 'assemble'; source: string; keep: boolean }
  | { type: 'translate'; source: string; showOnly: boolean }
  | { type: 'run' | 'step' | 'micro' | 'reset' }
  | { type: 'detail' | 'extended'; value: boolean }
  | { type: 'format'; value: number }
  | { type: 'limit'; value: number }
  | { type: 'write'; address: number; value: number }
type WorkerResult = {
  state: {
    memory: number[]
    display?: (string | number)[]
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

function machine(
  t: TestContext
): (message: WorkerRequest) => Promise<WorkerResult> {
  const worker = new Worker(path.join(__dirname, '..', 'src', 'worker.js'))
  let id = 0
  const pending = new Map<number, PendingRequest>()
  worker.on('message', (message: WorkerResponse): void => {
    const request = pending.get(message.id)
    if (!request) return
    pending.delete(message.id)
    if (message.error) request.reject(new Error(message.error))
    else if (message.result) request.resolve(message.result)
    else request.reject(new Error('Ungültige Antwort des Maschinenprozesses'))
  })
  worker.on('error', (error: Error): void => {
    for (const request of pending.values()) request.reject(error)
    pending.clear()
  })
  t.after((): Promise<number> => worker.terminate())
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

test('Assemblieren löscht oder erhält den übrigen Speicher', async (t: TestContext): Promise<void> => {
  const send = machine(t)
  await send({ type: 'write', address: 100, value: 42 })
  let result = await send({
    type: 'assemble',
    source: 'LOADI 7\nSTORE 20\nHALT\n',
    keep: true
  })
  assert.equal(result.error, undefined)
  assert.equal(result.state.memory[100], 42)
  assert.deepEqual(result.state.memory.slice(0, 6), [532, 7, 277, 20, 99, 0])
  result = await send({ type: 'assemble', source: 'HALT\n', keep: false })
  assert.equal(result.state.memory[100], 0)
  assert.equal(result.state.memory[65535], -1)
})

test('Pseudocode anzeigen verändert den Speicher nicht; Übersetzen lädt das Programm', async (t: TestContext): Promise<void> => {
  const send = machine(t)
  const source = 'programm Test\nvar x: GANZZAHL\nx = 7\nendeprogramm\n'
  await send({ type: 'write', address: 100, value: 42 })
  const preview = await send({ type: 'translate', source, showOnly: true })
  assert.equal(preview.error, undefined)
  assert.ok(preview.text)
  assert.match(preview.text, /LOADI\s+7/)
  assert.equal(preview.state.memory[100], 42)
  const loaded = await send({ type: 'translate', source, showOnly: false })
  assert.equal(loaded.error, undefined)
  assert.equal(loaded.state.memory[100], 0)
  const result = await send({ type: 'run' })
  assert.equal(result.state.memory[6], 7)
  assert.equal(result.state.enabled, false)
})

test('Schritt, Mikroschritt, Speicheränderung und Darstellungsmodus verwenden denselben Zustand', async (t: TestContext): Promise<void> => {
  const send = machine(t)
  await send({
    type: 'assemble',
    source: 'LOADI 7\nSTORE 20\nHALT\n',
    keep: false
  })
  const micro = await send({ type: 'micro' })
  assert.ok(micro.state.display)
  assert.notEqual(micro.state.display[20], '')
  const step = await send({ type: 'step' })
  assert.ok(step.state.display)
  assert.equal(step.state.display[5], '7')
  const stored = await send({ type: 'step' })
  assert.equal(stored.state.memory[20], 7)
  const formatted = await send({ type: 'format', value: 2 })
  assert.equal(formatted.state.format, 2)
  const write = await send({ type: 'write', address: 20, value: 65535 })
  assert.equal(write.state.memory[20], -1)
  await assert.rejects(
    send({ type: 'write', address: 65536, value: 0 }),
    /Adresse/
  )
})

test('Fehler und Endlosprogramme werden gemeldet', async (t: TestContext): Promise<void> => {
  const send = machine(t)
  const invalid = await send({
    type: 'assemble',
    source: 'HALT\nQUATSCH\n',
    keep: false
  })
  assert.ok(invalid.error)
  assert.match(invalid.error.message, /gültiger Befehl/)
  assert.equal(invalid.error.line, 2)
  assert.ok(Number.isInteger(invalid.error.column))
  const badData = await send({
    type: 'assemble',
    source: 'WORD ?\n',
    keep: false
  })
  assert.ok(badData.error)
  assert.match(badData.error.message, /Zahl erwartet/)
  const translated = await send({
    type: 'translate',
    source: 'programm Test\nendeprogramm\n// Kommentar ohne Zeilenumbruch',
    showOnly: true
  })
  assert.equal(translated.error, undefined)
  assert.ok(translated.text)
  assert.match(translated.text, /HALT/)
  await send({ type: 'assemble', source: 'JMP 0\n', keep: false })
  await send({ type: 'limit', value: 0.01 })
  const stopped = await send({ type: 'run' })
  assert.ok(stopped.runtimeError)
  assert.match(stopped.runtimeError, /Zeitüberschreitung/)
})

test('Erweiterter Modus unterstützt Stack-Adressierung im Mikroschritt', async (t: TestContext): Promise<void> => {
  const send = machine(t)
  await send({ type: 'extended', value: true })
  const invalid = await send({
    type: 'translate',
    source: 'ungültig',
    showOnly: true
  })
  assert.ok(invalid.error)
  assert.match(invalid.error.message, /programm/)
  assert.equal(invalid.error.line, 1)
  assert.ok(Number.isInteger(invalid.error.column))
  const assembled = await send({
    type: 'assemble',
    source: 'LOAD 0(SP)\nHALT\n',
    keep: false
  })
  assert.equal(assembled.error, undefined)
  await send({ type: 'micro' })
  const result = await send({ type: 'micro' })
  assert.equal(result.state.extended, true)
})

test('Umschalten der CPU am Befehlsanfang führt keinen Befehl aus', async (t: TestContext): Promise<void> => {
  const send = machine(t)
  await send({ type: 'assemble', source: 'LOADI 7\nHALT\n', keep: false })
  const switched = await send({ type: 'detail', value: false })
  assert.ok(switched.state.display)
  assert.equal(switched.state.display[5], '0')
  assert.equal(switched.state.display[13], '0')
  const stepped = await send({ type: 'step' })
  assert.ok(stepped.state.display)
  assert.equal(stepped.state.display[5], '7')
})
