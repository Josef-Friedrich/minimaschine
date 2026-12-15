import { expect } from 'vitest'
import * as fs from 'node:fs/promises'
import * as os from 'node:os'
import * as path from 'node:path'
import * as vscode from 'vscode'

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

async function runEditorSuite(
  document: vscode.TextDocument,
  filename: string,
  original: string
): Promise<void> {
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
}

async function runAssemblerAndWebviewSuite(
  document: vscode.TextDocument
): Promise<void> {
  await replace(document, 'LOADI 7\nSTORE 20\nHALT\n')
  await vscode.commands.executeCommand('minimaschine.assemble')
  await vscode.commands.executeCommand('minimaschine.assembleKeep')
  await replace(document, 'HALT\nQUATSCH\n')
  await vscode.commands.executeCommand('minimaschine.assemble')
  const diagnostics = vscode.languages.getDiagnostics(document.uri)
  expect(diagnostics[0]?.range.start.line).toBe(1)

  await replace(document, 'LOADI 7\nSTORE 20\nHALT\n')
  await vscode.commands.executeCommand('minimaschine.assemble')
  await vscode.commands.executeCommand('minimaschine.cpu')
  await vscode.commands.executeCommand('minimaschine.memory')
  await new Promise<void>(
    (resolve: (value: void | PromiseLike<void>) => void): void => {
      setTimeout(resolve, 1500)
    }
  )
  const tabs = vscode.window.tabGroups.all.flatMap(
    (group: vscode.TabGroup): readonly vscode.Tab[] => group.tabs
  )
  const cpu = tabs.find(
    (tab: vscode.Tab): boolean => tab.label === 'Minimaschine: CPU'
  )
  expect(cpu).toBeDefined()
  expect(
    tabs.some(
      (tab: vscode.Tab): boolean => tab.label === 'Minimaschine: Speicher'
    )
  ).toBe(true)
  if (!cpu) {
    throw new Error('Die CPU-Ansicht wurde nicht geöffnet')
  }
  await vscode.window.tabGroups.close(cpu)
  await vscode.commands.executeCommand('minimaschine.cpu')
  await new Promise<void>(
    (resolve: (value: void | PromiseLike<void>) => void): void => {
      setTimeout(resolve, 1500)
    }
  )
  expect(
    vscode.window.tabGroups.all
      .flatMap((group: vscode.TabGroup): readonly vscode.Tab[] => group.tabs)
      .some((tab: vscode.Tab): boolean => tab.label === 'Minimaschine: CPU')
  ).toBe(true)
}

async function runTranslationSuite(dir: string): Promise<void> {
  const pseudoFilename = path.join(dir, 'algo.pseudo')
  const assemblerFilename = path.join(dir, 'algo.mia')
  const original = 'programm Test\nvar x: GANZZAHL\nx = 7\nendeprogramm\n'
  await fs.writeFile(pseudoFilename, original)
  const document = await vscode.workspace.openTextDocument(pseudoFilename)
  await vscode.window.showTextDocument(document)

  await vscode.commands.executeCommand('minimaschine.translate')
  expect(await fs.readFile(assemblerFilename, 'utf8')).toMatch(/LOADI\s+7/)

  await replace(document, original.replace('x = 7', 'x = 9'))
  const warningDescriptor = Object.getOwnPropertyDescriptor(
    vscode.window,
    'showWarningMessage'
  )
  Object.defineProperty(vscode.window, 'showWarningMessage', {
    configurable: true,
    value: async (): Promise<string | undefined> => undefined
  })
  try {
    await vscode.commands.executeCommand('minimaschine.translate')
  } finally {
    if (warningDescriptor) {
      Object.defineProperty(
        vscode.window,
        'showWarningMessage',
        warningDescriptor
      )
    } else {
      Reflect.deleteProperty(vscode.window, 'showWarningMessage')
    }
  }
  expect(await fs.readFile(assemblerFilename, 'utf8')).toMatch(/LOADI\s+7/)

  Object.defineProperty(vscode.window, 'showWarningMessage', {
    configurable: true,
    value: async (): Promise<string> => 'Überschreiben'
  })
  try {
    await vscode.commands.executeCommand('minimaschine.translate')
  } finally {
    if (warningDescriptor) {
      Object.defineProperty(
        vscode.window,
        'showWarningMessage',
        warningDescriptor
      )
    } else {
      Reflect.deleteProperty(vscode.window, 'showWarningMessage')
    }
  }
  expect(await fs.readFile(assemblerFilename, 'utf8')).toMatch(/LOADI\s+9/)
}

export async function run(): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'minimaschine-test-'))
  const filename = path.join(dir, 'test.mia')
  const original = 'programm Test\nvar x: GANZZAHL\nx = 1\nendeprogramm\n'
  await fs.writeFile(filename, original)
  try {
    await runTranslationSuite(dir)
    const document = await vscode.workspace.openTextDocument(filename)
    await vscode.window.showTextDocument(document)
    await runEditorSuite(document, filename, original)
    await runAssemblerAndWebviewSuite(document)
    await vscode.window.showTextDocument(document)
    await vscode.commands.executeCommand(
      'workbench.action.revertAndCloseActiveEditor'
    )
  } finally {
    await fs.rm(path.join(dir, 'algo.pseudo'), { force: true })
    await fs.rm(path.join(dir, 'algo.mia'), { force: true })
    await fs.unlink(filename)
    await fs.rmdir(dir)
  }
  console.log('VS Code integration suites passed')
}
