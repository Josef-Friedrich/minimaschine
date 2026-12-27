/**
 * @module
 *
 * Runs machine operations in a worker thread, including assembly, pseudocode
 * translation, CPU execution, and machine-state reporting.
 */

import { parentPort } from 'node:worker_threads'

import { Parser, Scanner } from './minimaschine/assembly.js'
import { assemblerInstructions } from './minimaschine/cpu-constants.js'
import {
  Cpu,
  DetailedCpu,
  SimpleCpu,
  microSteps,
  type CpuDisplayUpdate
} from './minimaschine/cpu.js'
import { ErrorManager } from './minimaschine/error-manager.js'
import { sharedMemory } from './minimaschine/memory.js'
import {
  SimpleParser as SimpleMiniLanguageParser,
  ExtendedParser as ExtendedMiniLanguageParser
} from './minimaschine/minilanguage.js'
import {
  PseudocodeParser,
  ExtendedPseudocodeParser
} from './minimaschine/pseudocode.js'

/**
 * Discriminated requests accepted by the machine worker.
 */
type WorkerRequest =
  | { id: number; type: 'state' }
  | { id: number; type: 'assemble'; source: string; keep: boolean }
  | {
      id: number
      type: 'translate'
      source: string
      showOnly: boolean
      language?: 'minilanguage' | 'pseudocode'
    }
  | { id: number; type: 'run' | 'step' | 'micro' | 'reset' }
  | { id: number; type: 'detail' | 'extended'; value: boolean }
  | { id: number; type: 'format'; value: number }
  | { id: number; type: 'limit'; value: number }
  | { id: number; type: 'write'; address: number; value: number }

/**
 * Source location and message returned for an assembly or translation error.
 */
type MachineError = {
  message: string
  line: number
  column: number
  generated: boolean
}

/**
 * Snapshot of machine memory, execution options, and display state.
 */
type MachineState = {
  memory: number[]
  display?: CpuDisplayUpdate
  enabled: boolean
  detailed: boolean
  extended: boolean
  format: number
  seconds: number
  opcodes: string[]
}

/**
 * Optional output produced by a worker operation.
 */
type WorkerResult = {
  state?: MachineState
  error?: MachineError
  text?: string
  runtimeError?: string
}

/**
 * Shared machine state and the two CPU implementations used by this worker.
 */
const memory = sharedMemory
const detail = new DetailedCpu(memory)
const simple = new SimpleCpu(memory)
let cpu: DetailedCpu | SimpleCpu = detail
let detailed = true
let extended = false
let format = 0
let seconds = 5
let display: CpuDisplayUpdate | undefined
let enabled = true
let cpuError: string | undefined

/**
 * Captures CPU display callbacks for forwarding to the extension host.
 */
const observer = {
  onDisplayUpdate(update: CpuDisplayUpdate): void {
    display = structuredClone(update)
  },
  setExecutionControlsEnabled(value: boolean): void {
    enabled = value
  },
  reportError(text: string): void {
    cpuError = text
  }
}
detail.registerObserver(observer)
simple.registerObserver(observer)
cpu.reset()

/**
 * Converts the first parser error into the worker's transport shape.
 */
function failure(
  errors: ErrorManager,
  generated: boolean = false,
  absolutePosition: boolean = false
): MachineError | undefined {
  if (!errors.hasErrors()) {
    return undefined
  }
  const message = errors.getErrorMessage()
  const line = errors.getErrorLine()
  const column =
    errors.getErrorPosition() ?? (absolutePosition ? line : undefined)
  if (message === undefined || line === undefined || column === undefined) {
    throw new Error('Unvollständige Fehlermeldung der Minimaschine')
  }
  return {
    message,
    line,
    column,
    generated
  }
}

/**
 * Assembles source into shared memory and resets the CPU after success.
 */
function assemble(
  sourceText: string,
  clear: boolean,
  generated: boolean = false
): MachineError | undefined {
  if (clear) {
    memory.clear()
  }
  const errors = new ErrorManager()
  new Parser(new Scanner(sourceText), memory, errors, extended).parse()
  const error = failure(errors, generated)
  if (!error) {
    cpu.reset()
  }
  return error
}

/**
 * Translates a high-level source language and maps parser positions to source
 * coordinates.
 */
function translate(
  sourceText: string,
  language: 'minilanguage' | 'pseudocode' = 'pseudocode'
): {
  text: string
  error: MachineError | undefined
} {
  const errors = new ErrorManager()
  const text =
    language === 'minilanguage'
      ? extended
        ? new ExtendedMiniLanguageParser(sourceText, errors).parse()
        : new SimpleMiniLanguageParser(sourceText, errors).parse()
      : extended
        ? new ExtendedPseudocodeParser(sourceText, errors).parse()
        : new PseudocodeParser(sourceText, errors).parse()
  const error = failure(errors, false, true)
  if (error) {
    const position = error.column ?? error.line
    if (!Number.isInteger(position)) {
      throw new Error(`Fehler ohne Quellposition: ${error.message}`)
    }
    const prefix = sourceText.slice(0, Math.max(0, position - 1))
    const lines = prefix.split('\n')
    error.line = lines.length
    error.column = lines[lines.length - 1].length + 1
  }
  return { text, error }
}

/**
 * Builds the current machine snapshot sent to the extension host.
 */
function state(): MachineState {
  const opcodes: string[] = []
  for (let i = 0; i < 256; i++) {
    opcodes.push(assemblerInstructions.getMnemonic(i))
  }
  return {
    memory: memory.memory.slice(),
    display,
    enabled,
    detailed,
    extended,
    format,
    seconds,
    opcodes
  }
}

/**
 * Validates and executes one worker request, then returns the updated state.
 */
function handle(message: WorkerRequest): WorkerResult {
  cpuError = undefined
  let result: WorkerResult = {}
  switch (message.type) {
    case 'state':
      break
    case 'assemble':
      result.error = assemble(message.source, !message.keep)
      break
    case 'translate': {
      result = translate(message.source, message.language)
      if (!result.error && !message.showOnly) {
        if (result.text === undefined) {
          throw new Error('Übersetzung lieferte keinen Text')
        }
        result.error = assemble(result.text, true, true)
      }
      break
    }
    case 'run':
      cpu.run()
      break
    case 'step':
      cpu.step()
      break
    case 'micro':
      cpu.executeMicroStep()
      break
    case 'reset':
      cpu.reset()
      break
    case 'detail':
      if (typeof message.value !== 'boolean') {
        throw new Error('Ungültiger CPU-Modus')
      }
      if (message.value !== detailed) {
        const next = message.value ? detail : simple
        if (
          cpu instanceof DetailedCpu &&
          cpu.microStepState === microSteps.fetchOpcode
        ) {
          Cpu.prototype.copyStateTo.call(cpu, next)
        } else {
          cpu.copyStateTo(next)
        }
        cpu = next
        detailed = message.value
        cpu.setExecutionTimeLimit(seconds)
        cpu.publishDisplayUpdate({
          ...(cpu.progamCounter.value !== -1
            ? { programWindowStartAddress: cpu.progamCounter.value }
            : {}),
          ...(cpu.stackPointer.value !== -1
            ? { stackWindowStartAddress: cpu.stackPointer.value }
            : {})
        })
      }
      break
    case 'extended':
      if (typeof message.value !== 'boolean') {
        throw new Error('Ungültiger erweiterter Modus')
      }
      extended = message.value
      cpu.setExtendedMode(extended)
      break
    case 'format':
      if (
        !Number.isInteger(message.value) ||
        message.value < 0 ||
        message.value > 3
      ) {
        throw new Error('Ungültiges Anzeigeformat')
      }
      format = message.value
      for (const item of [detail, simple]) {
        item.setUnsignedDisplay(format === 1)
        item.setHexadecimalDisplay(format === 2)
      }
      cpu.refreshDisplay()
      break
    case 'limit':
      if (!Number.isFinite(message.value) || message.value <= 0) {
        throw new Error('Die Abbruchschranke muss positiv sein')
      }
      seconds = message.value
      cpu.setExecutionTimeLimit(seconds)
      break
    case 'write':
      if (
        !Number.isInteger(message.address) ||
        message.address < 0 ||
        message.address > 65535
      ) {
        throw new Error('Adresse muss zwischen 0 und 65535 liegen')
      }
      if (
        !Number.isInteger(message.value) ||
        message.value < -32768 ||
        message.value > 65535
      ) {
        throw new Error('Wert muss zwischen -32768 und 65535 liegen')
      }
      memory.setWord(message.address, message.value)
      cpu.refreshDisplay()
      break
    default:
      throw new Error('Unbekannte Aktion')
  }
  if (cpuError) {
    result.runtimeError = cpuError
  }
  return { ...result, state: state() }
}

const port = parentPort
if (!port) {
  throw new Error('Worker-Port ist nicht verfügbar')
}

port.on('message', (message: WorkerRequest): void => {
  try {
    port.postMessage({ id: message.id, result: handle(message) })
  } catch (error: unknown) {
    port.postMessage({
      id: message.id,
      error: error instanceof Error ? error.message : String(error),
      state: state()
    })
  }
})
