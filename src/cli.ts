#!/usr/bin/env node

import { readFileSync, realpathSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { markdownTable } from 'markdown-table'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

import { Parser as AssemblyParser, Scanner } from './minimaschine/assembly.js'
import {
  type OperandType,
  documentedAssemblyInstructions,
  instructionGroups,
  instructions
} from './minimaschine/cpu-constants.js'
import { DetailedCpu } from './minimaschine/cpu.js'
import { ErrorManager } from './minimaschine/error-manager.js'
import { Memory } from './minimaschine/memory.js'
import {
  SimpleParser as MiniParser,
  ExtendedParser as ExtendedMiniParser
} from './minimaschine/minilanguage.js'
import {
  PseudocodeParser,
  ExtendedPseudocodeParser
} from './minimaschine/pseudocode.js'

export function operandName(
  operand: OperandType,
  language: 'en' | 'de'
): string | undefined {
  if (language === 'de') {
    if (operand === 'ADDRESS') {
      return 'adresse'
    }
    if (operand === 'IMMEDIATE') {
      return 'zahl'
    }
  } else {
    if (operand === 'ADDRESS') {
      return 'address'
    }
    if (operand === 'IMMEDIATE') {
      return 'number'
    }
  }
  return undefined
}

function checkErrors(
  errors: ErrorManager,
  label: string,
  source?: string
): void {
  const error = errors.errors[0]
  if (!error) {
    return
  }

  let line = error.line
  let column = error.position
  if (source !== undefined && column !== undefined) {
    const prefix = source.slice(0, Math.max(0, column - 1))
    const lines = prefix.split('\n')
    line = lines.length
    column = lines[lines.length - 1].length + 1
  }
  const location = column === undefined ? `${line}` : `${line}:${column}`
  throw new Error(`${label}:${location}: ${error.message}`)
}

export function runFile(
  filePath: string,
  microstep: boolean,
  extended: boolean
): void {
  const extension = extname(filePath).toLowerCase()
  if (!['.mia', '.mis', '.pseudo'].includes(extension)) {
    throw new Error('Unterstützte Dateiendungen sind .mia, .mis und .pseudo.')
  }

  const source = readFileSync(filePath, 'utf8')
  let assembly = source
  if (extension !== '.mia') {
    const errors = new ErrorManager()
    const parser =
      extension === '.mis'
        ? extended
          ? new ExtendedMiniParser(source, errors)
          : new MiniParser(source, errors)
        : extended
          ? new ExtendedPseudocodeParser(source, errors)
          : new PseudocodeParser(source, errors)
    if (extension === '.mis') {
      assembly = (parser as MiniParser | ExtendedMiniParser).parse()
    } else {
      assembly = (parser as PseudocodeParser | ExtendedPseudocodeParser).parse()
    }
    checkErrors(errors, filePath, source)
  }

  const memory = new Memory()
  const errors = new ErrorManager()
  new AssemblyParser(new Scanner(assembly), memory, errors, extended).parse()
  checkErrors(
    errors,
    extension === '.mia' ? filePath : `${filePath} (generierter Assembler)`
  )

  const cpu = new DetailedCpu(memory)
  cpu.setExtendedMode(extended)
  let runtimeError: string | undefined
  cpu.registerObserver({
    onDisplayUpdate(
      dataValue,
      addressValue,
      alu1,
      alu2,
      alu3,
      ac,
      sp,
      eq,
      lt,
      ov,
      cr,
      mnemonic,
      operand,
      pc,
      _programAddresses,
      _programMemory,
      _dataAddresses,
      _dataMemory,
      _stackAddresses,
      _stackMemory,
      microStep,
      controlBus,
      aluOp
    ): void {
      if (!microStep || (!microstep && microStep !== 'complete')) {
        return
      }

      const state = `PC=${pc} Befehl=${mnemonic ?? ''}${operand ? ` ${operand}` : ''} AC=${ac} SP=${sp} EQ=${Number(eq)} LT=${Number(lt)} OV=${Number(ov)} CR=${Number(cr)}`
      if (microstep) {
        console.log(
          `${microStep} ${state} Datenbus=${dataValue} Adressbus=${addressValue} Steuerbus=${controlBus} ALU=${alu1} ${aluOp} ${alu2} -> ${alu3}`
        )
      } else {
        console.log(state)
      }
    },
    setExecutionControlsEnabled(): void {},
    reportError(text): void {
      runtimeError ??= text
    }
  })
  cpu.reset()

  const endTime = Date.now() + cpu.executionTimeLimit * 1000
  do {
    cpu.step()
    if (runtimeError) {
      throw new Error(runtimeError)
    }
    if (cpu.opcode === instructions.ill) {
      throw new Error('Illegaler Befehlscode')
    }
    if (cpu.opcode === instructions.halt) {
      return
    }
  } while (Date.now() < endTime)

  throw new Error('Programmabbruch wegen Zeitüberschreitung')
}

const args = hideBin(process.argv)
const cli = yargs(args)
  .scriptName('minimaschine')
  .locale('de')
  .option('markdown', {
    alias: 'm',
    type: 'boolean',
    describe: 'Befehle als Markdown-Tabelle ausgeben'
  })
  .option('json', {
    alias: 'j',
    type: 'boolean',
    describe: 'Befehle als JSON ausgeben'
  })
  .option('de', {
    type: 'boolean',
    describe: 'Assemblerbefehle auf Deutsch ausgeben'
  })
  .option('en', {
    type: 'boolean',
    describe: 'Assemblerbefehle auf Englisch ausgeben'
  })
  .command(
    'run <file-path>',
    'Programm ausführen',
    (command) =>
      command
        .positional('file-path', {
          type: 'string',
          demandOption: true,
          describe: 'Pfad zu einer .mia-, .mis- oder .pseudo-Datei'
        })
        .option('microstep', {
          type: 'boolean',
          default: false,
          describe: 'Alle Mikroschritte ausgeben'
        })
        .option('extended', {
          type: 'boolean',
          default: false,
          describe: 'Erweiterten Modus verwenden'
        }),
    ({ filePath, microstep, extended }) => {
      try {
        runFile(filePath, microstep, extended)
      } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exitCode = 1
      }
    }
  )
  .command(
    'help [topic]',
    'Hilfe, Maschinenbefehle oder Assemblerbefehle anzeigen',
    (command) =>
      command.positional('topic', {
        choices: ['machine-instructions', 'assembly-instructions'] as const,
        describe: 'Hilfethema'
      }),
    ({ topic, markdown, json, en }) => {
      if (topic === 'machine-instructions') {
        if (markdown) {
          const rows = Object.entries(instructions).map(([name, opcode]) => [
            name,
            String(opcode)
          ])
          console.log(markdownTable([['Befehl', 'Opcode'], ...rows]))
        } else if (json) {
          console.log(JSON.stringify(instructions, null, 2))
        } else {
          console.log(instructions)
        }
      } else if (topic === 'assembly-instructions') {
        const groups = Object.entries(instructionGroups).map(([id, group]) => ({
          name: en ? group.name : group.nameDe,
          instructions: Object.values(documentedAssemblyInstructions)
            .filter((instruction) => instruction.group === id)
            .map((instruction) => ({
              name: instruction.name,
              operand: operandName(instruction.operand, en ? 'en' : 'de'),
              description: en
                ? instruction.description
                : instruction.descriptionDe
            }))
        }))

        if (json) {
          console.log(JSON.stringify(groups, null, 2))
        } else {
          const headers = en
            ? ['Instruction', 'Description']
            : ['Befehl', 'Bedeutung']
          const sections = groups.map((group) => {
            const rows = group.instructions.map((instruction) => {
              const operand = instruction.operand
              return [
                `\`${instruction.name}${operand ? ` ${operand}` : ''}\``,
                instruction.description
              ]
            })
            return `#### ${group.name}\n\n${markdownTable([headers, ...rows])}`
          })
          console.log(sections.join('\n\n'))
        }
      } else {
        cli.showHelp('log')
      }
    }
  )
  .check(({ markdown, json, de, en, topic }) => {
    if (markdown && json) {
      throw new Error(
        'Die Optionen --markdown und --json können nicht gemeinsam verwendet werden.'
      )
    }
    if (de && en) {
      throw new Error(
        'Die Optionen --de und --en können nicht gemeinsam verwendet werden.'
      )
    }
    if ((de || en) && topic !== 'assembly-instructions') {
      throw new Error(
        'Die Optionen --de und --en gelten nur für assembly-instructions.'
      )
    }
    return true
  })
  .help()
  .strict()

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(realpathSync(resolve(process.argv[1]))).href
) {
  if (args.length === 0) {
    cli.showHelp('log')
  } else {
    cli.parse()
  }
}
