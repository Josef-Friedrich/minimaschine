#!/usr/bin/env node

import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

import { instructions } from './minimaschine/cpu-constants.js'

const args = hideBin(process.argv)
const cli = yargs(args)
  .scriptName('minimaschine')
  .locale('de')
  .command(
    'help [topic]',
    'Hilfe oder Maschinenbefehle anzeigen',
    (command) =>
      command.positional('topic', {
        choices: ['machine-instructions'] as const,
        describe: 'Hilfethema'
      }),
    ({ topic }) => {
      if (topic === 'machine-instructions') {
        console.log(instructions)
      } else {
        cli.showHelp('log')
      }
    }
  )
  .help()
  .strict()

if (args.length === 0) {
  cli.showHelp('log')
} else {
  cli.parse()
}
