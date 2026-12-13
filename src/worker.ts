'use strict'
export {}

import { parentPort } from 'node:worker_threads'
import * as fs from 'node:fs'
import * as path from 'node:path'

type WorkerRequest =
  | { id: number; type: 'state' }
  | { id: number; type: 'assemble'; source: string; keep: boolean }
  | { id: number; type: 'translate'; source: string; showOnly: boolean }
  | { id: number; type: 'run' | 'step' | 'micro' | 'reset' }
  | { id: number; type: 'detail' | 'extended'; value: boolean }
  | { id: number; type: 'format'; value: number }
  | { id: number; type: 'limit'; value: number }
  | { id: number; type: 'write'; address: number; value: number }
type MachineError = {
  message: string
  line: number
  column: number
  generated: boolean
}
type MachineState = {
  memory: number[]
  display?: unknown[]
  enabled: boolean
  detailed: boolean
  extended: boolean
  format: number
  seconds: number
  opcodes: string[]
}
type WorkerResult = {
  state?: MachineState
  error?: MachineError
  text?: string
  runtimeError?: string
}
type MachineMemory = {
  speicher: number[]
  SpeicherLöschen(): void
  WortSetzen(address: number, value: number): void
}
type ErrorManager = {
  FehlerAufgetreten(): boolean
  FehlertextMelden(): string
  FehlerzeileMelden(): number
  FehlerpositionMelden(): number
}
type CPU = {
  mikroStatus: number
  pc: { WertGeben(): number }
  sp: { WertGeben(): number }
  Registrieren(observer: {
    Befehlsmeldung(...args: unknown[]): void
    KnöpfeAktivieren(value: boolean): void
    Fehlermeldung(text: string): void
  }): void
  Ausführen(): void
  Schritt(): void
  MikroSchritt(): void
  ZurückSetzen(): void
  Übertragen(cpu: CPU): void
  ErweitertSetzen(value: boolean): void
  AbbruchSchrankeSetzen(value: number): void
  Melden(...values: unknown[]): void
  AnzeigeWiederholen(): void
  UnsigendSetzen(value: boolean): void
  HexaSetzen(value: boolean): void
}
type AssemblerParser = { Parse(): void }
type TranslateParser = { Parse(): string }
type MachineLibrary = {
  derSpeicher: MachineMemory
  FehlerVerwaltung: new () => ErrorManager
  Scanner: new (source: string) => unknown
  Parser: new (
    scanner: unknown,
    memory: MachineMemory,
    errors: ErrorManager,
    extended: boolean
  ) => AssemblerParser
  ParserEinfach: new (source: string, errors: ErrorManager) => TranslateParser
  ParserErweitert: new (source: string, errors: ErrorManager) => TranslateParser
  CpuDetail: new (memory: MachineMemory) => CPU
  CpuEinfach: new (memory: MachineMemory) => CPU
  Cpu: { prototype: { Übertragen: (this: CPU, cpu: CPU) => void } }
  MikroSchritte: { fetch_opcode: number }
  assemblerbefehle: { MnemonicGeben(opcode: number): string }
}

const vendor = path.join(__dirname, '..', 'vendor', 'minimaschine')
const files = [
  'CpuKonstanten.js',
  'Speicher.js',
  'FehlerVerwaltung.js',
  'Assembler.js',
  'Pseudocode.js',
  'CPUs.js'
]
const source = files
  .map((file: string): string =>
    fs.readFileSync(path.join(vendor, file), 'utf8')
  )
  .join('\n')
const createMachine = new Function(`${source}
  return { derSpeicher, FehlerVerwaltung, Scanner, Parser, ParserEinfach, ParserErweitert,
    Cpu, CpuDetail, CpuEinfach, MikroSchritte, assemblerbefehle };
`) as () => MachineLibrary
const lib = createMachine()
const memory = lib.derSpeicher
const detail = new lib.CpuDetail(memory)
const simple = new lib.CpuEinfach(memory)
let cpu = detail
let detailed = true
let extended = false
let format = 0
let seconds = 5
let display: unknown[] | undefined
let enabled = true
let cpuError: string | undefined
const observer = {
  Befehlsmeldung(...args: unknown[]): void {
    display = structuredClone(args)
  },
  KnöpfeAktivieren(value: boolean): void {
    enabled = value
  },
  Fehlermeldung(text: string): void {
    cpuError = text
  }
}
detail.Registrieren(observer)
simple.Registrieren(observer)
cpu.ZurückSetzen()

function failure(
  errors: ErrorManager,
  generated: boolean = false
): MachineError | undefined {
  if (!errors.FehlerAufgetreten()) return undefined
  return {
    message: errors.FehlertextMelden(),
    line: errors.FehlerzeileMelden(),
    column: errors.FehlerpositionMelden(),
    generated
  }
}

function assemble(
  sourceText: string,
  clear: boolean,
  generated: boolean = false
): MachineError | undefined {
  if (clear) memory.SpeicherLöschen()
  const errors = new lib.FehlerVerwaltung()
  new lib.Parser(new lib.Scanner(sourceText), memory, errors, extended).Parse()
  const error = failure(errors, generated)
  if (!error) cpu.ZurückSetzen()
  return error
}

function translate(sourceText: string): {
  text: string
  error: MachineError | undefined
} {
  const errors = new lib.FehlerVerwaltung()
  const parser = extended
    ? new lib.ParserErweitert(sourceText, errors)
    : new lib.ParserEinfach(sourceText, errors)
  const text = parser.Parse()
  const error = failure(errors)
  if (error) {
    const position = error.column ?? error.line
    if (!Number.isInteger(position))
      throw new Error(`Fehler ohne Quellposition: ${error.message}`)
    const prefix = sourceText.slice(0, Math.max(0, position - 1))
    const lines = prefix.split('\n')
    error.line = lines.length
    error.column = lines[lines.length - 1].length + 1
  }
  return { text, error }
}

function state(): MachineState {
  const opcodes: string[] = []
  for (let i = 0; i < 256; i++)
    opcodes.push(lib.assemblerbefehle.MnemonicGeben(i))
  return {
    memory: memory.speicher.slice(),
    display,
    enabled,
    detailed,
    extended,
    format,
    seconds,
    opcodes
  }
}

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
      result = translate(message.source)
      if (!result.error && !message.showOnly) {
        if (result.text === undefined)
          throw new Error('Übersetzung lieferte keinen Text')
        result.error = assemble(result.text, true, true)
      }
      break
    }
    case 'run':
      cpu.Ausführen()
      break
    case 'step':
      cpu.Schritt()
      break
    case 'micro':
      cpu.MikroSchritt()
      break
    case 'reset':
      cpu.ZurückSetzen()
      break
    case 'detail':
      if (typeof message.value !== 'boolean')
        throw new Error('Ungültiger CPU-Modus')
      if (message.value !== detailed) {
        const next = message.value ? detail : simple
        if (detailed && cpu.mikroStatus === lib.MikroSchritte.fetch_opcode) {
          lib.Cpu.prototype.Übertragen.call(cpu, next)
        } else {
          cpu.Übertragen(next)
        }
        cpu = next
        detailed = message.value
        cpu.AbbruchSchrankeSetzen(seconds)
        cpu.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          cpu.pc.WertGeben(),
          -1,
          cpu.sp.WertGeben(),
          '',
          ''
        )
      }
      break
    case 'extended':
      if (typeof message.value !== 'boolean')
        throw new Error('Ungültiger erweiterter Modus')
      extended = message.value
      cpu.ErweitertSetzen(extended)
      break
    case 'format':
      if (
        !Number.isInteger(message.value) ||
        message.value < 0 ||
        message.value > 3
      )
        throw new Error('Ungültiges Anzeigeformat')
      format = message.value
      for (const item of [detail, simple]) {
        item.UnsigendSetzen(format === 1)
        item.HexaSetzen(format === 2)
      }
      cpu.AnzeigeWiederholen()
      break
    case 'limit':
      if (!Number.isFinite(message.value) || message.value <= 0)
        throw new Error('Die Abbruchschranke muss positiv sein')
      seconds = message.value
      cpu.AbbruchSchrankeSetzen(seconds)
      break
    case 'write':
      if (
        !Number.isInteger(message.address) ||
        message.address < 0 ||
        message.address > 65535
      )
        throw new Error('Adresse muss zwischen 0 und 65535 liegen')
      if (
        !Number.isInteger(message.value) ||
        message.value < -32768 ||
        message.value > 65535
      )
        throw new Error('Wert muss zwischen -32768 und 65535 liegen')
      memory.WortSetzen(message.address, message.value)
      cpu.AnzeigeWiederholen()
      break
    default:
      throw new Error('Unbekannte Aktion')
  }
  if (cpuError) result.runtimeError = cpuError
  return { ...result, state: state() }
}

const port = parentPort
if (!port) throw new Error('Worker-Port ist nicht verfügbar')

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
