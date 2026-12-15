import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

type Command = { command: string; icon?: string }
type MenuItem = { command: string; when?: string; group?: string }
type Manifest = {
  contributes: {
    commands: Command[]
    menus: { 'editor/title': MenuItem[] }
  }
}

const actionCommands = [
  'minimaschine.assemble',
  'minimaschine.assembleKeep',
  'minimaschine.translate'
]
const manifest: Manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8')
)

describe('Editoraktionen', (): void => {
  it('bietet die passenden Befehle nur für den jeweiligen Dateityp an', (): void => {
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
        when: 'resourceExtname =~ /\\.pseudo$/i',
        group: 'navigation@1'
      }
    ])
  })

  it('verwendet für die drei Befehle unterscheidbare Standardicons', (): void => {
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
