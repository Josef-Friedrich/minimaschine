#!/usr/bin/env node

import { markdownTable } from 'markdown-table'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

import { instructions } from './minimaschine/cpu-constants.js'

const args = hideBin(process.argv)
const cli = yargs(args)
  .scriptName('minimaschine')
  .locale('de')
  .option('markdown', {
    alias: 'm',
    type: 'boolean',
    describe: 'Maschinenbefehle als Markdown-Tabelle ausgeben'
  })
  .option('json', {
    alias: 'j',
    type: 'boolean',
    describe: 'Maschinenbefehle als JSON ausgeben'
  })
  .command(
    'help [topic]',
    'Hilfe oder Maschinenbefehle anzeigen',
    (command) =>
      command.positional('topic', {
        choices: ['machine-instructions'] as const,
        describe: 'Hilfethema'
      }),
    ({ topic, markdown, json }) => {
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
      } else {
        cli.showHelp('log')
      }
    }
  )
  .check(({ markdown, json }) => {
    if (markdown && json) {
      throw new Error(
        'Die Optionen --markdown und --json können nicht gemeinsam verwendet werden.'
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
