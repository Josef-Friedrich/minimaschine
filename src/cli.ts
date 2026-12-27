#!/usr/bin/env node

import { readFileSync, realpathSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { Command } from 'commander'
import { markdownTable } from 'markdown-table'

import {
  type OperandType,
  documentedAssemblyInstructions,
  instructionGroups
} from './minimaschine/assembly-instructions.js'
import {
  illegalOpcode,
  machineInstructions
} from './minimaschine/machine-instructions.js'
import { Machine } from './minimaschine/machine.js'

const instructionOpcodes = {
  ...Object.fromEntries(
    Object.entries(machineInstructions).map(([name, { opcode }]) => [
      name,
      opcode
    ])
  ),
  ill: illegalOpcode
}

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
  const machine = new Machine()
  machine.extended = extended
  let assembly = source
  if (extension !== '.mia') {
    const language = extension === '.mis' ? 'minilanguage' : 'pseudocode'
    assembly = machine.translate(source, language)
    machine.errors.check(filePath, source)
  }

  machine.assemble(assembly)
  machine.errors.check(
    extension === '.mia' ? filePath : `${filePath} (generierter Assembler)`
  )

  let runtimeError: string | undefined
  machine.registerObserver({
    onDisplayUpdate(update): void {
      const {
        dataValue,
        addressValue,
        alu1,
        alu2,
        alu3,
        ac,
        sp,
        eqflag: eq,
        ltflag: lt,
        ovflag: ov,
        crflag: cr,
        ir1: mnemonic,
        ir2: operand,
        pc,
        microStep,
        controlBusDisplay: controlBus,
        aluOp
      } = update
      if (!microStep || (!microstep && microStep !== 'complete')) {
        return
      }

      const instruction = [mnemonic, operand].filter(Boolean).join(' ')
      const state = [
        `PC=${pc}`,
        instruction ? `Befehl=${instruction}` : undefined,
        `AC=${ac}`,
        `SP=${sp}`,
        `EQ=${Number(eq)}`,
        `LT=${Number(lt)}`,
        `OV=${Number(ov)}`,
        `CR=${Number(cr)}`
      ]
        .filter((value): value is string => value !== undefined)
        .join(' ')
      if (microstep) {
        const activity = [
          dataValue && `Datenbus=${dataValue}`,
          addressValue && `Adressbus=${addressValue}`,
          controlBus && `Steuerbus=${controlBus}`,
          alu1 && `ALU=${alu1}`,
          aluOp,
          alu2,
          alu3 && `-> ${alu3}`
        ]
          .filter((value): value is string => Boolean(value))
          .join(' ')
        console.log([microStep, state, activity].filter(Boolean).join(' '))
      } else {
        console.log(state)
      }
    },
    setExecutionControlsEnabled(): void {},
    reportError(text): void {
      runtimeError ??= text
    }
  })
  machine.reset()

  const endTime = Date.now() + machine.executionTimeLimit * 1000
  do {
    machine.step()
    if (runtimeError) {
      throw new Error(runtimeError)
    }
    if (machine.opcode === illegalOpcode) {
      throw new Error('Illegaler Befehlscode')
    }
    if (machine.opcode === machineInstructions.halt.opcode) {
      return
    }
  } while (Date.now() < endTime)

  throw new Error('Programmabbruch wegen Zeitüberschreitung')
}

const cli = new Command()

cli
  .name('minimaschine')
  .description('Minimaschine Kommandozeilenwerkzeug')
  .option('-m, --markdown', 'Befehle als Markdown-Tabelle ausgeben')
  .option('-j, --json', 'Befehle als JSON ausgeben')
  .option('--de', 'Assemblerbefehle auf Deutsch ausgeben')
  .option('--en', 'Assemblerbefehle auf Englisch ausgeben')
  .showHelpAfterError()
  .action((): void => {
    try {
      validateOptions(cli.opts())
    } catch (error: unknown) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    }
  })

function validateOptions(
  options: {
    markdown?: boolean
    json?: boolean
    de?: boolean
    en?: boolean
  },
  topic?: string
): void {
  if (options.markdown && options.json) {
    throw new Error(
      'Die Optionen --markdown und --json können nicht gemeinsam verwendet werden.'
    )
  }
  if (options.de && options.en) {
    throw new Error(
      'Die Optionen --de und --en können nicht gemeinsam verwendet werden.'
    )
  }
  if ((options.de || options.en) && topic !== 'assembly-instructions') {
    throw new Error(
      'Die Optionen --de und --en gelten nur für assembly-instructions.'
    )
  }
}

const runCommand = cli
  .command('run')
  .description('Programm ausführen')
  .argument('<file-path>', 'Pfad zu einer .mia-, .mis- oder .pseudo-Datei')
  .option('--microstep', 'Alle Mikroschritte ausgeben', false)
  .option('--extended', 'Erweiterten Modus verwenden', false)
  .action((filePath: string, _options, command: Command): void => {
    const options = command.optsWithGlobals()
    try {
      validateOptions(options)
      runFile(filePath, Boolean(options.microstep), Boolean(options.extended))
    } catch (error: unknown) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    }
  })

runCommand.configureHelp({
  commandUsage: () => 'run <file-path> [Optionen]'
})

const helpCommand = cli
  .command('help')
  .description('Hilfe, Maschinenbefehle oder Assemblerbefehle anzeigen')
  .argument('[topic]', 'Hilfethema')
  .action((topic: string | undefined, _options, command: Command): void => {
    const options = command.optsWithGlobals()
    try {
      validateOptions(options, topic)
    } catch (error: unknown) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
      return
    }

    if (!topic) {
      cli.help()
      return
    }
    if (topic !== 'machine-instructions' && topic !== 'assembly-instructions') {
      console.error(`Unbekanntes Hilfethema: ${topic}`)
      process.exitCode = 1
      return
    }

    if (topic === 'machine-instructions') {
      if (options.markdown) {
        const rows = Object.entries(instructionOpcodes).map(
          ([name, opcode]) => [name, String(opcode)]
        )
        console.log(markdownTable([['Befehl', 'Opcode'], ...rows]))
      } else if (options.json) {
        console.log(JSON.stringify(instructionOpcodes, null, 2))
      } else {
        console.log(instructionOpcodes)
      }
    } else {
      const groups = Object.entries(instructionGroups).map(([id, group]) => ({
        name: options.en ? group.name : group.nameDe,
        instructions: Object.values(documentedAssemblyInstructions)
          .filter((instruction) => instruction.group === id)
          .map((instruction) => ({
            name: instruction.name,
            operand: operandName(instruction.operand, options.en ? 'en' : 'de'),
            description: options.en
              ? instruction.description
              : instruction.descriptionDe
          }))
      }))

      if (options.json) {
        console.log(JSON.stringify(groups, null, 2))
      } else {
        const headers = options.en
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
    }
  })

helpCommand.configureHelp({
  commandUsage: () => 'help [topic]'
})

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(realpathSync(resolve(process.argv[1]))).href
) {
  if (process.argv.slice(2).length === 0) {
    cli.help()
  } else {
    cli.parse(process.argv)
  }
}
