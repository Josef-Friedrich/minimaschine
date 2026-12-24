import * as fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import * as os from 'node:os'
import * as path from 'node:path'

import { afterEach, beforeAll, beforeEach, expect, it } from 'vitest'
import * as vscode from 'vscode'

let dir: string
let filename: string
let extensionVscode: typeof import('vscode')
const original = 'programm Test\nvar x: GANZZAHL\nx = 1\nendeprogramm\n'

async function resetEditors(): Promise<void> {
  for (const document of vscode.workspace.textDocuments) {
    if (document.isDirty) {
      await vscode.window.showTextDocument(document)
      await vscode.commands.executeCommand(
        'workbench.action.revertAndCloseActiveEditor'
      )
    }
  }
  const tabs = vscode.window.tabGroups.all.flatMap(
    (group): readonly vscode.Tab[] => group.tabs
  )
  if (tabs.length) {
    expect(await vscode.window.tabGroups.close(tabs)).toBe(true)
  }
  await vscode.commands.executeCommand('vscode.setEditorLayout', {
    orientation: 0,
    groups: [{}]
  })
}

beforeAll(async (): Promise<void> => {
  const extension = vscode.extensions.getExtension(
    'JosefFriedrich.minimaschine'
  )
  if (!extension) {
    throw new Error('Minimaschine-Erweiterung nicht gefunden')
  }
  // VS Code supplies a separate API instance to the plugin's test worker.
  extensionVscode = createRequire(
    path.join(extension.extensionPath, 'dist', 'src', 'extension.js')
  )('vscode') as typeof import('vscode')
  await extension.activate()
})

beforeEach(async (): Promise<void> => {
  await resetEditors()
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'minimaschine-test-ng-'))
  filename = path.join(dir, 'test.mia')
  await fs.writeFile(filename, original)
})

afterEach(async (): Promise<void> => {
  try {
    await resetEditors()
  } finally {
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true })
      dir = ''
    }
  }
})

async function replace(
  document: vscode.TextDocument,
  text: string
): Promise<void> {
  const edit = new vscode.WorkspaceEdit()
  const end = document.positionAt(document.getText().length)
  edit.replace(
    document.uri,
    new vscode.Range(new vscode.Position(0, 0), end),
    text
  )
  expect(await vscode.workspace.applyEdit(edit)).toBe(true)
}

it('creates assembler and pseudocode files in the workspace', async (): Promise<void> => {
  const inputDescriptor = Object.getOwnPropertyDescriptor(
    extensionVscode.window,
    'showInputBox'
  )
  const errorDescriptor = Object.getOwnPropertyDescriptor(
    extensionVscode.window,
    'showErrorMessage'
  )
  const foldersDescriptor = Object.getOwnPropertyDescriptor(
    extensionVscode.workspace,
    'workspaceFolders'
  )
  let input: string | undefined
  let folders: readonly vscode.WorkspaceFolder[] | undefined = [
    { uri: vscode.Uri.file(dir), name: 'Test', index: 0 }
  ]
  const errors: string[] = []
  Object.defineProperty(extensionVscode.window, 'showInputBox', {
    configurable: true,
    value: async (
      options: vscode.InputBoxOptions
    ): Promise<string | undefined> => {
      expect(options.validateInput?.('')).toBeTruthy()
      expect(options.validateInput?.('..')).toBeTruthy()
      return input
    }
  })
  Object.defineProperty(extensionVscode.window, 'showErrorMessage', {
    configurable: true,
    value: async (message: string): Promise<undefined> => {
      errors.push(message)
      return undefined
    }
  })
  Object.defineProperty(extensionVscode.workspace, 'workspaceFolders', {
    configurable: true,
    get: (): readonly vscode.WorkspaceFolder[] | undefined => folders
  })
  const createdDir = path.join(dir, 'new-files')
  try {
    input = path.join('new-files', 'nested', 'assembler')
    await vscode.commands.executeCommand('minimaschine.newAssembler')
    const assembler = path.join(createdDir, 'nested', 'assembler.mia')
    expect(await fs.readFile(assembler, 'utf8')).toBe('')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(assembler)
    expect(vscode.window.activeTextEditor?.document.languageId).toBe(
      'minimaschine'
    )

    input = path.join(createdDir, 'algorithm.txt')
    await vscode.commands.executeCommand('minimaschine.newPseudocode')
    const pseudo = path.join(createdDir, 'algorithm.txt.pseudo')
    expect(await fs.readFile(pseudo, 'utf8')).toBe('')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(pseudo)

    input = path.join(createdDir, 'existing.MIA')
    await fs.writeFile(input, 'HALT\n')
    await vscode.commands.executeCommand('minimaschine.newAssembler')
    expect(await fs.readFile(input, 'utf8')).toBe('HALT\n')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(input)
    await expect(fs.stat(`${input}.mia`)).rejects.toMatchObject({
      code: 'ENOENT'
    })

    input = path.join(createdDir, 'existing.pseudo')
    await fs.writeFile(input, 'programm Test\nendeprogramm\n')
    await vscode.commands.executeCommand('minimaschine.newPseudocode')
    expect(await fs.readFile(input, 'utf8')).toBe(
      'programm Test\nendeprogramm\n'
    )
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(input)

    input = undefined
    await vscode.commands.executeCommand('minimaschine.newAssembler')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(
      path.join(createdDir, 'existing.pseudo')
    )
    expect(errors).toHaveLength(0)

    folders = undefined
    input = 'relative'
    await vscode.commands.executeCommand('minimaschine.newAssembler')
    expect(errors.pop()).toMatch(/relativen Dateipfad.*Arbeitsordner/)

    input = path.join(createdDir, 'absolute')
    await vscode.commands.executeCommand('minimaschine.newAssembler')
    expect(await fs.readFile(`${input}.mia`, 'utf8')).toBe('')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(
      `${input}.mia`
    )

    input = path.join(createdDir, 'existing.pseudo', 'nested')
    await vscode.commands.executeCommand('minimaschine.newAssembler')
    expect(errors.pop()).toMatch(/^Minimaschine: /)
    expect(
      await fs.readFile(path.join(createdDir, 'existing.pseudo'), 'utf8')
    ).toBe('programm Test\nendeprogramm\n')
    expect(errors).toHaveLength(0)
  } finally {
    for (const [object, key, descriptor] of [
      [extensionVscode.window, 'showInputBox', inputDescriptor],
      [extensionVscode.window, 'showErrorMessage', errorDescriptor],
      [extensionVscode.workspace, 'workspaceFolders', foldersDescriptor]
    ] as const) {
      if (descriptor) {
        Object.defineProperty(object, key, descriptor)
      } else {
        Reflect.deleteProperty(object, key)
      }
    }
  }
})

async function runTranslationSuite(
  scenario: 'create' | 'decline-overwrite' | 'confirm-overwrite'
): Promise<string> {
  const pseudoFilename = path.join(dir, 'algo.pseudo')
  const assemblerFilename = path.join(dir, 'algo.mia')
  const source = 'programm Test\nvar x: GANZZAHL\nx = 7\nendeprogramm\n'
  await fs.writeFile(pseudoFilename, source)
  const document = await vscode.workspace.openTextDocument(pseudoFilename)
  await vscode.window.showTextDocument(document)

  await vscode.commands.executeCommand('minimaschine.translate')
  if (scenario === 'create') {
    return fs.readFile(assemblerFilename, 'utf8')
  }
  expect(await fs.readFile(assemblerFilename, 'utf8')).toMatch(/LOADI\s+7/)

  await replace(document, source.replace('x = 7', 'x = 9'))
  const warningDescriptor = Object.getOwnPropertyDescriptor(
    extensionVscode.window,
    'showWarningMessage'
  )
  Object.defineProperty(extensionVscode.window, 'showWarningMessage', {
    configurable: true,
    value: async (): Promise<string | undefined> =>
      scenario === 'confirm-overwrite' ? 'Überschreiben' : undefined
  })
  try {
    await vscode.commands.executeCommand('minimaschine.translate')
  } finally {
    if (warningDescriptor) {
      Object.defineProperty(
        extensionVscode.window,
        'showWarningMessage',
        warningDescriptor
      )
    } else {
      Reflect.deleteProperty(extensionVscode.window, 'showWarningMessage')
    }
  }
  return fs.readFile(assemblerFilename, 'utf8')
}

it('translates pseudocode into a new assembler file', async (): Promise<void> => {
  expect(await runTranslationSuite('create')).toMatch(/LOADI\s+7/)
})

it('keeps the existing assembler file when overwrite is declined', async (): Promise<void> => {
  expect(await runTranslationSuite('decline-overwrite')).toMatch(/LOADI\s+7/)
})

it('replaces the assembler file after overwrite is confirmed', async (): Promise<void> => {
  expect(await runTranslationSuite('confirm-overwrite')).toMatch(/LOADI\s+9/)
})

it('shows generated assembler for unsaved pseudocode changes', async (): Promise<void> => {
  const document = await vscode.workspace.openTextDocument(filename)
  await vscode.window.showTextDocument(document)
  await replace(document, original.replace('x = 1', 'x = 7'))
  expect(document.isDirty).toBe(true)
  await vscode.commands.executeCommand('minimaschine.showAssembler')
  const activeEditor = vscode.window.activeTextEditor
  expect(activeEditor).toBeDefined()
  if (!activeEditor) {
    throw new Error('Der Assemblereditor wurde nicht geöffnet')
  }
  const generated = activeEditor.document
  expect(generated.isUntitled).toBe(true)
  expect(generated.getText()).toMatch(/LOADI\s+7/)
  expect(await fs.readFile(filename, 'utf8')).toBe(original)
  await vscode.commands.executeCommand(
    'workbench.action.revertAndCloseActiveEditor'
  )
  await vscode.window.showTextDocument(document)
})

it('opens and reuses CPU and memory views across layout changes', async (): Promise<void> => {
  const document = await vscode.workspace.openTextDocument(filename)
  await vscode.window.showTextDocument(document)
  const panelTabs = (): vscode.Tab[] =>
    vscode.window.tabGroups.all
      .flatMap((group): readonly vscode.Tab[] => group.tabs)
      .filter(
        (tab): boolean =>
          tab.label === 'Minimaschine: CPU' ||
          tab.label === 'Minimaschine: Speicher'
      )
  const getPanel = (label: string): vscode.Tab => {
    const matches = panelTabs().filter((tab): boolean => tab.label === label)
    expect(matches).toHaveLength(1)
    const tab = matches[0]
    if (!tab) {
      throw new Error(`Ansicht nicht gefunden: ${label}`)
    }
    return tab
  }
  const waitForPanel = async (label: string): Promise<vscode.Tab> => {
    for (let attempt = 0; attempt < 40; attempt++) {
      if (panelTabs().some((tab): boolean => tab.label === label)) {
        return getPanel(label)
      }
      await new Promise<void>((resolve): void => {
        setTimeout(resolve, 50)
      })
    }
    return getPanel(label)
  }
  const resetLayout = async (): Promise<void> => {
    const tabs = panelTabs()
    if (tabs.length && !(await vscode.window.tabGroups.close(tabs, true))) {
      throw new Error('Maschinenansichten konnten nicht geschlossen werden')
    }
    await vscode.commands.executeCommand('vscode.setEditorLayout', {
      orientation: 0,
      groups: [{}]
    })
    await vscode.window.showTextDocument(document)
  }

  await resetLayout()
  await replace(document, 'LOADI 7\nSTORE 20\nHALT\n')
  for (const command of [
    'minimaschine.assemble',
    'minimaschine.assembleKeep'
  ]) {
    await resetLayout()
    await vscode.commands.executeCommand(command)
    const cpu = getPanel('Minimaschine: CPU')
    const memory = getPanel('Minimaschine: Speicher')
    expect(vscode.window.activeTextEditor?.document).toBe(document)
    expect(vscode.window.activeTextEditor?.viewColumn).toBe(
      vscode.ViewColumn.One
    )
    expect(cpu.group.viewColumn).toBe(vscode.ViewColumn.Two)
    expect(memory.group.viewColumn).toBe(vscode.ViewColumn.Three)
    const layout = await vscode.commands.executeCommand<{
      orientation: number
      groups: { groups?: object[] }[]
    }>('vscode.getEditorLayout')
    expect(layout.orientation).toBe(0)
    expect(layout.groups).toHaveLength(2)
    expect(layout.groups[0].groups).toBeUndefined()
    expect(layout.groups[1].groups).toHaveLength(2)

    await vscode.commands.executeCommand(command)
    expect(getPanel('Minimaschine: CPU').group.viewColumn).toBe(
      cpu.group.viewColumn
    )
    expect(getPanel('Minimaschine: Speicher').group.viewColumn).toBe(
      memory.group.viewColumn
    )
  }

  await resetLayout()
  await Promise.all([
    vscode.commands.executeCommand('minimaschine.assemble'),
    vscode.commands.executeCommand('minimaschine.assembleKeep')
  ])
  expect(getPanel('Minimaschine: CPU').group.viewColumn).toBe(
    vscode.ViewColumn.Two
  )
  expect(getPanel('Minimaschine: Speicher').group.viewColumn).toBe(
    vscode.ViewColumn.Three
  )
  expect(vscode.window.tabGroups.all).toHaveLength(3)

  await vscode.commands.executeCommand(
    'workbench.action.focusSecondEditorGroup'
  )
  await vscode.commands.executeCommand('workbench.action.moveEditorToLeftGroup')
  await vscode.window.showTextDocument(document, vscode.ViewColumn.One)
  const movedCpu = getPanel('Minimaschine: CPU')
  expect(movedCpu.group.viewColumn).toBe(vscode.ViewColumn.One)
  const memoryColumn = getPanel('Minimaschine: Speicher').group.viewColumn
  await vscode.commands.executeCommand('minimaschine.assemble')
  expect(getPanel('Minimaschine: CPU').group.viewColumn).toBe(
    vscode.ViewColumn.One
  )
  expect(getPanel('Minimaschine: Speicher').group.viewColumn).toBe(memoryColumn)

  expect(
    await vscode.window.tabGroups.close(
      getPanel('Minimaschine: Speicher'),
      true
    )
  ).toBe(true)
  expect(vscode.window.activeTextEditor?.document).toBe(document)
  await vscode.commands.executeCommand('minimaschine.assembleKeep')
  expect(getPanel('Minimaschine: CPU').group.viewColumn).toBe(
    vscode.ViewColumn.One
  )
  await waitForPanel('Minimaschine: Speicher')

  await vscode.commands.executeCommand('minimaschine.cpu')
  await vscode.commands.executeCommand('minimaschine.memory')
  expect(
    await vscode.window.tabGroups.close(getPanel('Minimaschine: CPU'), true)
  ).toBe(true)
  await vscode.window.showTextDocument(document)
  const remainingMemory = getPanel('Minimaschine: Speicher').group.viewColumn
  await vscode.commands.executeCommand('minimaschine.assemble')
  await waitForPanel('Minimaschine: CPU')
  expect(getPanel('Minimaschine: Speicher').group.viewColumn).toBe(
    remainingMemory
  )

  expect(
    await vscode.window.tabGroups.close(getPanel('Minimaschine: CPU'), true)
  ).toBe(true)
  await vscode.commands.executeCommand('minimaschine.cpu')
  await waitForPanel('Minimaschine: CPU')

  await resetLayout()
  await vscode.commands.executeCommand('vscode.setEditorLayout', {
    orientation: 0,
    groups: [{}, {}]
  })
  await fs.writeFile(path.join(dir, 'algo.mia'), '')
  const otherDocument = await vscode.workspace.openTextDocument(
    vscode.Uri.joinPath(document.uri, '..', 'algo.mia')
  )
  const otherEditor = await vscode.window.showTextDocument(
    otherDocument,
    vscode.ViewColumn.Two
  )
  await vscode.window.showTextDocument(document, vscode.ViewColumn.One)
  await vscode.commands.executeCommand('minimaschine.assemble')
  expect(vscode.window.activeTextEditor?.document).toBe(document)
  expect(getPanel('Minimaschine: CPU').group.viewColumn).toBe(
    vscode.ViewColumn.Two
  )
  expect(getPanel('Minimaschine: Speicher').group.viewColumn).toBe(
    vscode.ViewColumn.Three
  )
  expect(otherEditor.viewColumn).toBe(vscode.ViewColumn.Four)
})

it('reports invalid assembly without opening machine views', async (): Promise<void> => {
  const document = await vscode.workspace.openTextDocument(filename)
  await vscode.window.showTextDocument(document)
  await replace(document, 'HALT\nQUATSCH\n')
  for (const command of [
    'minimaschine.assemble',
    'minimaschine.assembleKeep'
  ]) {
    await vscode.commands.executeCommand(command)
    const diagnostics = vscode.languages.getDiagnostics(document.uri)
    expect(diagnostics[0]?.range.start.line).toBe(1)
    expect(
      vscode.window.tabGroups.all
        .flatMap((group): readonly vscode.Tab[] => group.tabs)
        .filter(
          (tab): boolean =>
            tab.label === 'Minimaschine: CPU' ||
            tab.label === 'Minimaschine: Speicher'
        )
    ).toHaveLength(0)
  }
})
