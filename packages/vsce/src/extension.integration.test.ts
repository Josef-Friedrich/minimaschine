import * as fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import * as os from 'node:os'
import * as path from 'node:path'

import { chromium, Locator, type Browser, type Frame } from 'playwright-core'
import { afterEach, beforeAll, beforeEach, expect, it } from 'vitest'
import * as vscode from 'vscode'

let dir: string
let filename: string
let extensionVscode: typeof import('vscode')
let webviewBrowser: Browser | undefined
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
    path.join(extension.extensionPath, 'dist', 'extension.js')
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
    try {
      await webviewBrowser?.close()
    } finally {
      webviewBrowser = undefined
      await resetEditors()
    }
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

it('creates assembler, Minisprache, and pseudocode files in the workspace', async (): Promise<void> => {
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

    input = path.join('new-files', 'nested', 'program')
    await vscode.commands.executeCommand('minimaschine.newMiniLanguage')
    const minilanguage = path.join(createdDir, 'nested', 'program.mis')
    expect(await fs.readFile(minilanguage, 'utf8')).toBe('')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(
      minilanguage
    )
    expect(vscode.window.activeTextEditor?.document.languageId).toBe(
      'minimaschine-minilanguage'
    )

    input = path.join(createdDir, 'algorithm.txt')
    await vscode.commands.executeCommand('minimaschine.newPseudocode')
    const pseudo = path.join(createdDir, 'algorithm.txt.pseudo')
    expect(await fs.readFile(pseudo, 'utf8')).toBe('')
    expect(vscode.window.activeTextEditor?.document.uri.fsPath).toBe(pseudo)
    expect(vscode.window.activeTextEditor?.document.languageId).toBe(
      'minimaschine-pseudocode'
    )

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

it('translates Minisprache into a sibling assembler file', async (): Promise<void> => {
  const minilanguageFilename = path.join(dir, 'programm.mis')
  const assemblerFilename = path.join(dir, 'programm.mia')
  await fs.writeFile(
    minilanguageFilename,
    'PROGRAM Demo;\nVAR a;\nBEGIN\na := 7;\nEND Demo.'
  )
  const document = await vscode.workspace.openTextDocument(minilanguageFilename)
  await vscode.window.showTextDocument(document)
  expect(document.languageId).toBe('minimaschine-minilanguage')

  await vscode.commands.executeCommand('minimaschine.translate')

  expect(await fs.readFile(assemblerFilename, 'utf8')).toMatch(/LOADI\s+7/)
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

type CpuSnapshot = {
  count: number
  detailed: boolean
  extended: boolean
  seconds: number
  enabled: boolean
  memory20: number
  display?: {
    ac?: string
    pc?: string
    microStep?: string
  }
}

async function cpuState(frame: Frame): Promise<CpuSnapshot | undefined> {
  return frame.evaluate((): CpuSnapshot | undefined =>
    Reflect.get(window, '__minimaschineTestState')
  )
}

async function waitForCpuState(
  frame: Frame,
  previousCount: number,
  matches: (state: CpuSnapshot) => boolean
): Promise<CpuSnapshot> {
  let result: CpuSnapshot | undefined
  await expect
    .poll(
      async (): Promise<boolean> => {
        const state = await cpuState(frame)
        if (state && state.count > previousCount && matches(state)) {
          result = state
          return true
        }
        return false
      },
      { timeout: 10_000 }
    )
    .toBe(true)
  if (!result) {
    throw new Error('CPU-Zustand wurde nicht aktualisiert')
  }
  return result
}

async function clickCpu(
  frame: Frame,
  selector: string,
  matches: (state: CpuSnapshot) => boolean
): Promise<CpuSnapshot> {
  const previous = await cpuState(frame)
  await frame.locator(selector).click()
  return waitForCpuState(frame, previous?.count ?? 0, matches)
}

async function findWebview(selector: string): Promise<Frame> {
  const profile = process.env.MINIMASCHINE_TEST_PROFILE
  if (!profile) {
    throw new Error('VS-Code-Testprofil fehlt')
  }
  const [port] = (
    await fs.readFile(
      path.join(profile, 'user-data', 'DevToolsActivePort'),
      'utf8'
    )
  ).split('\n')
  webviewBrowser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`)
  let webviewFrame: Frame | undefined
  await expect
    .poll(
      async (): Promise<boolean> => {
        if (!webviewBrowser) {
          throw new Error('VS-Code-Testbrowser fehlt')
        }
        for (const context of webviewBrowser.contexts()) {
          for (const page of context.pages()) {
            for (const frame of page.frames()) {
              if (await frame.locator(selector).count()) {
                webviewFrame = frame
                return true
              }
            }
          }
        }
        return false
      },
      { timeout: 20_000 }
    )
    .toBe(true)
  if (!webviewFrame) {
    throw new Error(`Webview nicht gefunden: ${selector}`)
  }
  return webviewFrame
}

async function openCpu(): Promise<Frame> {
  const document = await vscode.workspace.openTextDocument(filename)
  await vscode.window.showTextDocument(document)
  await replace(document, 'LOADI 7\nSTORE 20\nHALT\n')
  await vscode.commands.executeCommand('minimaschine.assemble')
  const cpuFrame = await findWebview('#detail')
  await cpuFrame.evaluate((): void => {
    window.addEventListener('message', (event: MessageEvent): void => {
      if (event.data?.type !== 'state') {
        return
      }
      const state = event.data.state
      const previous: CpuSnapshot | undefined = Reflect.get(
        window,
        '__minimaschineTestState'
      )
      Reflect.set(window, '__minimaschineTestState', {
        count: (previous?.count ?? 0) + 1,
        detailed: state.detailed,
        extended: state.extended,
        seconds: state.seconds,
        enabled: state.enabled,
        memory20: state.memory[20],
        display: state.display
      })
    })
  })
  await clickCpu(
    cpuFrame,
    '[data-action="reset"]',
    (state): boolean => state.enabled
  )
  if (!(await cpuFrame.locator('#detail').isChecked())) {
    await clickCpu(cpuFrame, '#detail', (state): boolean => state.detailed)
  }
  if (await cpuFrame.locator('#extended').isChecked()) {
    await clickCpu(cpuFrame, '#extended', (state): boolean => !state.extended)
  }
  return cpuFrame
}

it('displays memory in every selected format', async (): Promise<void> => {
  const document = await vscode.workspace.openTextDocument(filename)
  await vscode.window.showTextDocument(document)
  await replace(document, 'LOADI -1\nHALT\n')
  await vscode.commands.executeCommand('minimaschine.assemble')
  const frame = await findWebview('#format')
  await expect
    .poll((): Promise<string> =>
      frame.locator('body').evaluate((body) => getComputedStyle(body).padding)
    )
    .toBe('0px 12px 12px')
  const format = frame.locator('#format')
  const row = frame.locator('.memory-row').first()
  await expect.poll((): Promise<number> => row.locator('span').count()).toBe(11)
  const previousFormat = await format.inputValue()
  await frame.evaluate((): void => {
    window.addEventListener('message', (event: MessageEvent): void => {
      if (event.data?.type === 'state') {
        Reflect.set(
          window,
          '__minimaschineMemoryFormat',
          event.data.state.format
        )
      }
    })
  })

  const cells = async (): Promise<string[]> =>
    row.locator('span').allTextContents()
  try {
    for (const [label, expected] of [
      ['Zahl mit Vorzeichen', ['0', '532', '-1', '99', '0']],
      ['Zahl ohne Vorzeichen', ['0', '532', '65535', '99', '0']],
      ['Zahl hexadezimal', ['0', '0214', 'ffff', '0063', '0000']],
      ['Opcodes anzeigen', ['0', 'LOADI', '65535', 'HALT', '0']],
      ['Zahl mit Vorzeichen', ['0', '532', '-1', '99', '0']]
    ] as const) {
      await format.selectOption({ label })
      await expect
        .poll(async (): Promise<string[]> => (await cells()).slice(0, 5))
        .toEqual(expected)
      expect(await format.locator('option:checked').textContent()).toBe(label)
    }
  } finally {
    await frame.evaluate((): boolean =>
      Reflect.deleteProperty(window, '__minimaschineMemoryFormat')
    )
    await format.selectOption(previousFormat)
    await expect
      .poll((): Promise<number | undefined> =>
        frame.evaluate((): number | undefined =>
          Reflect.get(window, '__minimaschineMemoryFormat')
        )
      )
      .toBe(Number(previousFormat))
  }
})

it('executes individual CPU and micro steps by clicking', async (): Promise<void> => {
  const frame = await openCpu()
  const micro = await clickCpu(frame, '#cpumikro', (state): boolean =>
    Boolean(state.display?.microStep)
  )
  expect(micro.enabled).toBe(true)

  await clickCpu(
    frame,
    '[data-action="reset"]',
    (state): boolean => state.display?.pc === '0'
  )
  const step = await clickCpu(
    frame,
    '#cpuschritt',
    (state): boolean => state.display?.ac === '7'
  )
  expect(step.memory20).toBe(0)
  await clickCpu(frame, '#cpuschritt', (state): boolean => state.memory20 === 7)
  await clickCpu(
    frame,
    '[data-action="reset"]',
    (state): boolean => state.display?.ac === '0'
  )
})

it('executes CPU actions through command-palette commands', async (): Promise<void> => {
  const frame = await openCpu()

  let previous = (await cpuState(frame))?.count ?? 0
  await vscode.commands.executeCommand('minimaschine.micro')
  await waitForCpuState(frame, previous, (state): boolean =>
    Boolean(state.display?.microStep)
  )

  previous = (await cpuState(frame))?.count ?? 0
  await vscode.commands.executeCommand('minimaschine.reset')
  await waitForCpuState(
    frame,
    previous,
    (state): boolean => state.display?.ac === '0'
  )

  previous = (await cpuState(frame))?.count ?? 0
  await vscode.commands.executeCommand('minimaschine.step')
  await waitForCpuState(
    frame,
    previous,
    (state): boolean => state.display?.ac === '7'
  )

  previous = (await cpuState(frame))?.count ?? 0
  await vscode.commands.executeCommand('minimaschine.reset')
  await waitForCpuState(
    frame,
    previous,
    (state): boolean => state.display?.ac === '0'
  )

  previous = (await cpuState(frame))?.count ?? 0
  await vscode.commands.executeCommand('minimaschine.run')
  const run = await waitForCpuState(
    frame,
    previous,
    (state): boolean => !state.enabled
  )
  expect(run.memory20).toBe(7)

  previous = (await cpuState(frame))?.count ?? 0
  await vscode.commands.executeCommand('minimaschine.reset')
  await waitForCpuState(frame, previous, (state): boolean => state.enabled)
})

it('runs a program and resets the halted CPU by clicking', async (): Promise<void> => {
  const frame = await openCpu()
  expect((await cpuState(frame))?.memory20).toBe(0)
  const run = await clickCpu(
    frame,
    '[data-action="run"]',
    (state): boolean => !state.enabled
  )
  expect(run.memory20).toBe(7)
  for (const selector of ['#cpuausführen', '#cpuschritt', '#cpumikro']) {
    expect(await frame.locator(selector).isDisabled()).toBe(true)
  }
  await clickCpu(
    frame,
    '[data-action="reset"]',
    (state): boolean => state.enabled && state.display?.ac === '0'
  )
  expect(await frame.locator('#cpuschritt').isEnabled()).toBe(true)
})

it('switches CPU display modes by clicking the checkboxes', async (): Promise<void> => {
  const frame = await openCpu()
  const detailed = frame.locator('#cpu-detailed')
  const simple = frame.locator('#cpu-simple')
  expect(await detailed.isVisible()).toBe(true)
  expect(await simple.isVisible()).toBe(false)
  const bounds = await detailed.boundingBox()
  expect(bounds?.width).toBeGreaterThan(0)
  expect(bounds?.width).toBeLessThanOrEqual(600)
  expect(bounds?.height).toBeCloseTo((bounds?.width ?? 0) * (400 / 600), 0)
  expect(await detailed.locator('text[data-field="ac"]').textContent()).toBe(
    '0'
  )
  await clickCpu(
    frame,
    '#cpuschritt',
    (state): boolean => state.display?.ac === '7'
  )
  expect(await detailed.locator('text[data-field="ac"]').textContent()).toBe(
    '7'
  )

  await clickCpu(frame, '#detail', (state): boolean => !state.detailed)
  expect(await frame.locator('#detail').isChecked()).toBe(false)
  expect(await frame.locator('#cpumikro').isDisabled()).toBe(true)
  expect(await detailed.isVisible()).toBe(false)
  expect(await simple.isVisible()).toBe(true)
  expect(await simple.locator('text[data-field="ac"]').textContent()).toBe('7')
  expect(
    await simple.locator('[data-element="extended"]').getAttribute('display')
  ).toBe('none')

  await clickCpu(frame, '#extended', (state): boolean => state.extended)
  expect(await frame.locator('#extended').isChecked()).toBe(true)
  expect(
    await simple.locator('[data-element="extended"]').getAttribute('display')
  ).toBe('inline')
  expect(
    await simple.locator('[data-element="memory-frame"]').getAttribute('height')
  ).toBe('170')
  await clickCpu(frame, '#extended', (state): boolean => !state.extended)
  expect(await frame.locator('#extended').isChecked()).toBe(false)
  await clickCpu(frame, '#detail', (state): boolean => state.detailed)
  expect(await frame.locator('#detail').isChecked()).toBe(true)
  expect(await frame.locator('#cpumikro').isEnabled()).toBe(true)
  expect(await detailed.isVisible()).toBe(true)
  expect(await detailed.locator('text[data-field="ac"]').textContent()).toBe(
    '7'
  )
  await clickCpu(
    frame,
    '[data-action="reset"]',
    (state): boolean => state.display?.ac === '0'
  )
  expect(await detailed.locator('text[data-field="ac"]').textContent()).toBe(
    '0'
  )
})

it('updates detailed SVG text and memory rows without stale values', async (): Promise<void> => {
  const frame = await openCpu()
  const detailed = frame.locator('#cpu-detailed')
  const update = {
    dataValue: 'DATA',
    addressValue: 'ADDR',
    controlBusDisplay: 'READ',
    alu1: '1',
    alu2: '2',
    alu3: '3',
    aluOp: '+',
    microStep: 'Test',
    ac: '<42>',
    sp: '65534',
    eqflag: true,
    ltflag: false,
    ovflag: true,
    crflag: false,
    ir1: 'LOAD',
    ir2: '20',
    pc: '1',
    programAddresses: ['0', '1'],
    programMemory: ['LOAD', 'HALT'],
    dataAddresses: ['20'],
    dataMemory: ['42'],
    stackAddresses: ['65534'],
    stackMemory: ['7']
  }
  const send = async (
    display: object,
    extended: boolean,
    isDetailed = true
  ): Promise<void> =>
    frame.evaluate(
      ({ display, extended, isDetailed }): void => {
        window.dispatchEvent(
          new MessageEvent('message', {
            data: {
              type: 'state',
              state: {
                detailed: isDetailed,
                extended,
                seconds: 5,
                enabled: true,
                memory: [],
                display
              }
            }
          })
        )
      },
      { display, extended, isDetailed }
    )

  await send(update, true)
  const text = (name: string): Locator =>
    detailed.locator(`text[data-field="${name}"]`)
  expect(await text('ac').textContent()).toBe('<42>')
  expect(await text('sr').textContent()).toBe('Z:* N:  V:* C: ')
  expect(await text('ir1').getAttribute('fill')).toBe(
    'var(--vscode-charts-orange, rgb(255, 127, 0))'
  )
  expect(await text('micro-step').textContent()).toBe('Mikroschritt: Test')
  expect(await text('stack-value-0').textContent()).toBe('7')
  expect(await text('data-value-0').getAttribute('y')).toBe('215')
  expect(
    await detailed.locator('[data-element="extended"]').getAttribute('display')
  ).toBe('inline')
  await text('program-value-0').evaluate((element): void => {
    Reflect.set(window, '__minimaschineTestText', element)
  })

  await send(
    {
      ...update,
      ir1: '123',
      dataValue: undefined,
      microStep: undefined,
      programMemory: ['NEW'],
      dataMemory: [],
      stackMemory: []
    },
    false
  )
  expect(await text('ir1').getAttribute('fill')).toBe(
    'var(--vscode-editor-foreground, black)'
  )
  expect(await text('data-bus').textContent()).toBe('')
  expect(await text('micro-step').textContent()).toBe('')
  expect(await text('program-value-0').textContent()).toBe('NEW')
  expect(
    await text('program-value-0').evaluate(
      (element): boolean =>
        Reflect.get(window, '__minimaschineTestText') === element
    )
  ).toBe(true)
  expect(await text('program-value-1').count()).toBe(0)
  expect(await text('stack-value-0').count()).toBe(0)
  expect(
    await detailed.locator('[data-element="extended"]').getAttribute('display')
  ).toBe('none')

  await send(update, true, false)
  const simple = frame.locator('#cpu-simple')
  expect(await simple.locator('text[data-field="ac"]').textContent()).toBe(
    '<42>'
  )
  expect(await simple.locator('text[data-field="equal"]').textContent()).toBe(
    '*'
  )
  expect(
    await simple.locator('text[data-field="overflow"]').textContent()
  ).toBe('*')
  expect(await simple.locator('text[data-field="carry"]').textContent()).toBe(
    ' '
  )
  expect(
    await simple.locator('text[data-field="stack-value-0"]').textContent()
  ).toBe('7')
  expect(
    await simple.locator('[data-element="extended"]').getAttribute('display')
  ).toBe('inline')
})

it('sets the execution limit and reports an invalid value', async (): Promise<void> => {
  const frame = await openCpu()
  const initial = await cpuState(frame)
  if (!initial) {
    throw new Error('CPU-Anfangszustand fehlt')
  }
  const descriptor = Object.getOwnPropertyDescriptor(
    extensionVscode.window,
    'showErrorMessage'
  )
  const errors: string[] = []
  Object.defineProperty(extensionVscode.window, 'showErrorMessage', {
    configurable: true,
    value: async (message: string): Promise<undefined> => {
      errors.push(message)
      return undefined
    }
  })
  try {
    await frame.locator('#limit').fill('0.125')
    await clickCpu(
      frame,
      '#setLimit',
      (state): boolean => state.seconds === 0.125
    )
    expect(await frame.locator('#limit').inputValue()).toBe('0.125')
    await frame.locator('#limit').fill('0')
    await clickCpu(
      frame,
      '#setLimit',
      (state): boolean => state.seconds === 0.125
    )
    await expect
      .poll((): string | undefined => errors[0])
      .toMatch(/Abbruchschranke muss positiv sein/)
    expect(await frame.locator('#limit').inputValue()).toBe('0.125')
    expect(errors).toHaveLength(1)
  } finally {
    try {
      await frame.locator('#limit').fill(String(initial.seconds))
      await clickCpu(
        frame,
        '#setLimit',
        (state): boolean => state.seconds === initial.seconds
      )
    } finally {
      if (descriptor) {
        Object.defineProperty(
          extensionVscode.window,
          'showErrorMessage',
          descriptor
        )
      } else {
        Reflect.deleteProperty(extensionVscode.window, 'showErrorMessage')
      }
    }
  }
})
