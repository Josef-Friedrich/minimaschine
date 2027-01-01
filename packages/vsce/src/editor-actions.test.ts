import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

type Command = { command: string; title?: string; icon?: string }
type MenuItem = { command: string; when?: string; group?: string }
type Language = { id: string; extensions: string[] }
type Grammar = { language: string; scopeName: string; path: string }
type Manifest = {
  contributes: {
    commands: Command[]
    menus: { 'editor/title': MenuItem[] }
    languages: Language[]
    grammars: Grammar[]
  }
}

const actionCommands = [
  'minimaschine.assemble',
  'minimaschine.assembleKeep',
  'minimaschine.translate'
]
const cpuCommands = [
  ['minimaschine.run', 'Minimaschine: Ausführen (CPU)'],
  ['minimaschine.step', 'Minimaschine: Schritt ausführen (CPU)'],
  ['minimaschine.micro', 'Minimaschine: Mikroschritt ausführen (CPU)'],
  ['minimaschine.reset', 'Minimaschine: zurücksetzen (CPU)']
]
const manifest: Manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8')
)

describe('Editor actions', (): void => {
  it('offers the CPU commands with the requested titles', (): void => {
    expect(
      manifest.contributes.commands
        .filter((command): boolean =>
          cpuCommands.some(([id]) => id === command.command)
        )
        .map((command): [string, string] => [
          command.command,
          command.title ?? ''
        ])
    ).toEqual(cpuCommands)
  })

  it('registers a TextMate grammar for pseudocode files', (): void => {
    expect(manifest.contributes.languages).toContainEqual(
      expect.objectContaining({
        id: 'minimaschine-pseudocode',
        extensions: ['.pseudo']
      })
    )
    expect(manifest.contributes.grammars).toContainEqual({
      language: 'minimaschine-pseudocode',
      scopeName: 'source.minimaschine-pseudocode',
      path: './syntaxes/pseudocode.tmLanguage.json'
    })
  })

  it('offers the appropriate commands only for their respective file type', (): void => {
    const items = manifest.contributes.menus['editor/title'].filter((item) =>
      actionCommands.includes(item.command)
    )
    expect(items).toEqual([
      {
        command: 'minimaschine.assemble',
        when: 'resourceExtname =~ /\\.mia$/i && editorLangId == minimaschine',
        group: 'navigation@1'
      },
      {
        command: 'minimaschine.assembleKeep',
        when: 'resourceExtname =~ /\\.mia$/i && editorLangId == minimaschine',
        group: 'navigation@2'
      },
      {
        command: 'minimaschine.translate',
        when: 'resourceExtname =~ /\\.pseudo$/i && editorLangId == minimaschine-pseudocode',
        group: 'navigation@1'
      },
      {
        command: 'minimaschine.translate',
        when: 'resourceExtname =~ /\\.mis$/i && editorLangId == minimaschine-minilanguage',
        group: 'navigation@1'
      }
    ])
  })

  it('uses distinguishable default icons for the three commands', (): void => {
    const icons = manifest.contributes.commands
      .filter((command): boolean => actionCommands.includes(command.command))
      .map((command): string | undefined => command.icon)
    expect(icons).toHaveLength(3)
    expect(new Set(icons).size).toBe(3)
    for (const icon of icons) {
      expect(icon).toMatch(/^\$\([a-z-]+\)$/)
    }
  })
})
