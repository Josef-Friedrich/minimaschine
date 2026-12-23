#!/usr/bin/env node

import { markdownTable } from 'markdown-table'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

import {
  documentedAssemblyInstructions,
  instructionGroups,
  instructions
} from './minimaschine/cpu-constants.js'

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
            name.toUpperCase(),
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
              operand: en ? instruction.operand : instruction.operandDe,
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
            const rows = group.instructions.map((instruction) => [
              `\`${instruction.name}${instruction.operand ? ` ${instruction.operand}` : ''}\``,
              instruction.description
            ])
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

if (args.length === 0) {
  cli.showHelp('log')
} else {
  cli.parse()
}
