/**
 * @module
 *
 * Provides the VS Code extension host for Minimaschine, registering editor
 * commands, coordinating machine workers, and managing CPU and memory webviews.
 */

import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import * as path from 'node:path'
import { Worker } from 'node:worker_threads'

import * as vscode from 'vscode'

import type { CpuDisplayUpdate } from './minimaschine/cpu.js'

/**
 * Kind of the machine webview panel managed by the extension.
 */
type PanelKind = 'cpu' | 'memory'

/**
 * Message shape accepted from webviews before worker-specific validation.
 */
type WorkerRequest = { type: string; [key: string]: unknown }

/**
 * Source location and message returned for a machine error.
 */
type MachineError = {
  message: string
  line: number
  column: number
  generated?: boolean
}

/**
 * Machine data shared with the CPU and memory webviews.
 */
type MachineState = {
  memory: number[]
  display?: CpuDisplayUpdate
  enabled: boolean
  detailed: boolean
  extended: boolean
  format: number
  seconds: number
  opcodes: string[]
}

/**
 * Result of a machine worker operation.
 */
type WorkerResult = {
  state?: MachineState
  error?: MachineError
  text?: string
  runtimeError?: string
}

/**
 * Correlates a worker response with its originating request.
 */
type WorkerMessage = {
  id: number
  result?: WorkerResult
  error?: string
  state?: MachineState
}

/**
 * Promise handlers for a worker request awaiting a response.
 */
type PendingRequest = {
  resolve: (result: WorkerResult) => void
  reject: (error: Error) => void
}

/**
 * VS Code command callback accepted by the extension registration helper.
 */
type CommandHandler = (...args: unknown[]) => unknown

/**
 * Starts the machine worker and registers the extension's commands and panels.
 */
export function activate(context: vscode.ExtensionContext): void {
  // The extension host's inherited debug flags can suspend the worker on F5.
  const worker = new Worker(new URL('./worker.js', import.meta.url), {
    execArgv: []
  })
  const pending = new Map<number, PendingRequest>()
  const panels = new Map<PanelKind, vscode.WebviewPanel>()
  const diagnostics =
    vscode.languages.createDiagnosticCollection('minimaschine')
  let nextId = 0
  let workerFailure: Error | undefined
  let disposing = false

  /**
   * Rejects pending work and reports a terminal worker failure once.
   */
  function failWorker(error: unknown): void {
    if (workerFailure) {
      return
    }
    workerFailure = error instanceof Error ? error : new Error(String(error))
    for (const { reject } of pending.values()) {
      reject(workerFailure)
    }
    pending.clear()
    vscode.window.showErrorMessage(
      `Minimaschine: Maschinenprozess beendet: ${workerFailure.message}`
    )
  }
  worker.on('error', failWorker)
  worker.on('exit', (code: number): void => {
    if (!disposing) {
      failWorker(new Error(`Exit-Code ${code}`))
    }
  })
  worker.on('message', (message: WorkerMessage): void => {
    const request = pending.get(message.id)
    if (!request) {
      return
    }
    pending.delete(message.id)
    const state = message.result?.state || message.state
    if (state) {
      for (const panel of panels.values()) {
        panel.webview.postMessage({ type: 'state', state })
      }
    }
    if (message.error) {
      request.reject(new Error(message.error))
    } else if (message.result) {
      request.resolve(message.result)
    } else {
      request.reject(new Error('Ungültige Antwort des Maschinenprozesses'))
    }
  })

  /**
   * Sends a request to the worker and resolves it when the matching reply
   * arrives.
   */
  function send(message: WorkerRequest): Promise<WorkerResult> {
    if (workerFailure) {
      return Promise.reject(workerFailure)
    }
    return new Promise<WorkerResult>(
      (
        resolve: (result: WorkerResult) => void,
        reject: (error: Error) => void
      ): void => {
        const id = ++nextId
        pending.set(id, { resolve, reject })
        worker.postMessage({ ...message, id })
      }
    )
  }

  /**
   * Displays an operation error using the extension's standard message prefix.
   */
  function report(error: unknown): void {
    vscode.window.showErrorMessage(
      `Minimaschine: ${error instanceof Error ? error.message : String(error)}`
    )
  }

  /**
   * Resolves an extension resource to a URI that the webview can load.
   */
  function resource(webview: vscode.Webview, ...parts: string[]): vscode.Uri {
    return webview.asWebviewUri(
      vscode.Uri.joinPath(context.extensionUri, ...parts)
    )
  }

  /**
   * Builds the secure HTML document for a CPU or memory webview.
   */
  function html(webview: vscode.Webview, kind: PanelKind): string {
    const css = resource(webview, 'media', 'style.css')
    const script = resource(webview, 'dist', 'web-views', `${kind}.js`)
    const nonce = randomBytes(16).toString('base64')
    const content =
      kind === 'cpu'
        ? `
      <div id="cpubild">
        ${readFileSync(vscode.Uri.joinPath(context.extensionUri, 'media', 'cpu-detailed.svg').fsPath, 'utf8')}
        ${readFileSync(vscode.Uri.joinPath(context.extensionUri, 'media', 'cpu-simple.svg').fsPath, 'utf8')}
      </div>
      <div class="controls">
        <button id="cpuausführen" data-action="run">Ausführen</button>
        <button id="cpuschritt" data-action="step">Schritt</button>
        <button id="cpumikro" data-action="micro">Mikroschritt</button>
        <button data-action="reset">Zurücksetzen</button>
      </div>
      <div class="controls"><label><input id="detail" type="checkbox" checked> Detaildarstellung</label>
      <label><input id="extended" type="checkbox"> Erweiterte Darstellung</label></div>
      <div class="controls"><label>Abbruchschranke in s <input id="limit" type="number" min="0.001" step="any" value="5"></label>
      <button id="setLimit">Setzen</button></div>`
        : `
      <label>Darstellung <select id="format">
        <option value="0">Zahl mit Vorzeichen</option><option value="1">Zahl ohne Vorzeichen</option>
        <option value="2">Zahl hexadezimal</option><option value="3">Opcodes anzeigen</option>
      </select></label>
      <div class="memory-header" aria-hidden="true"><span>Adresse</span><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></div>
      <div id="memory" tabindex="0" aria-label="Speicherinhalt"><div id="space"><div id="rows"></div></div></div>
      <div class="controls"><label>Adresse: <input id="address" type="number" min="0" max="65535"></label>
      <label>Wert: <input id="value" type="number" min="-32768" max="65535"></label>
      <button id="write">Speichern</button></div>`
    return `<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}' ${webview.cspSource};">
      <link rel="stylesheet" href="${css}"></head><body>${content}
      <script type="module" nonce="${nonce}" src="${script}"></script></body></html>`
  }

  /**
   * Reveals an existing panel or creates and initializes the requested panel.
   */
  function open(
    kind: PanelKind,
    viewColumn: vscode.ViewColumn = vscode.ViewColumn.Beside
  ): void {
    let panel = panels.get(kind)
    if (panel) {
      panel.reveal(panel.viewColumn, true)
      return
    }
    panel = vscode.window.createWebviewPanel(
      `minimaschine.${kind}`,
      kind === 'cpu' ? 'Minimaschine: CPU' : 'Minimaschine: Speicher',
      { viewColumn, preserveFocus: true },
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(context.extensionUri, 'media'),
          vscode.Uri.joinPath(context.extensionUri, 'src', 'web-views'),
          vscode.Uri.joinPath(context.extensionUri, 'dist', 'web-views'),
          vscode.Uri.joinPath(context.extensionUri, 'dist', 'minimaschine')
        ]
      }
    )
    try {
      panel.webview.html = html(panel.webview, kind)
    } catch (error: unknown) {
      panel.dispose()
      report(error)
      return
    }
    panels.set(kind, panel)
    panel.onDidDispose((): void => {
      panels.delete(kind)
    })
    panel.webview.onDidReceiveMessage(
      async (message: WorkerRequest): Promise<void> => {
        const actions =
          kind === 'cpu'
            ? [
                'state',
                'run',
                'step',
                'micro',
                'reset',
                'detail',
                'extended',
                'limit'
              ]
            : ['state', 'format', 'write']
        if (!message || !actions.includes(message.type)) {
          report(new Error('Ungültige Ansichtsaktion'))
          return
        }
        try {
          const result = await send(message)
          if (result.runtimeError) {
            report(new Error(result.runtimeError))
          }
        } catch (error: unknown) {
          report(error)
        }
      }
    )
  }

  /**
   * Registers a command under the extension's command namespace.
   */
  function register(command: string, fn: CommandHandler): void {
    context.subscriptions.push(
      vscode.commands.registerCommand(`minimaschine.${command}`, fn)
    )
  }
  async function newSourceFile(
    extension: '.mia' | '.mis' | '.pseudo'
  ): Promise<void> {
    try {
      const input = await vscode.window.showInputBox({
        prompt: `Dateipfad für die neue ${extension}-Datei`,
        validateInput: (value: string): string | undefined => {
          const filename = value.trim()
          const basename = path.basename(filename)
          return !filename ||
            filename.endsWith(path.sep) ||
            (path.sep === '\\' && filename.endsWith('/')) ||
            basename === '.' ||
            basename === '..'
            ? 'Bitte einen gültigen Dateipfad eingeben.'
            : undefined
        }
      })
      if (input === undefined) {
        return
      }
      const filename = input.trim()
      const folder = vscode.workspace.workspaceFolders?.[0]
      let uri: vscode.Uri
      if (path.isAbsolute(filename)) {
        uri = vscode.Uri.file(filename)
      } else if (folder) {
        uri = vscode.Uri.joinPath(folder.uri, filename)
      } else {
        throw new Error(
          'Für einen relativen Dateipfad muss ein Arbeitsordner geöffnet sein.'
        )
      }
      if (!uri.path.toLowerCase().endsWith(extension)) {
        uri = uri.with({ path: `${uri.path}${extension}` })
      }
      await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(uri, '..'))
      const edit = new vscode.WorkspaceEdit()
      edit.createFile(uri, { ignoreIfExists: true })
      if (!(await vscode.workspace.applyEdit(edit))) {
        throw new Error(`Datei konnte nicht erstellt werden: ${uri.toString()}`)
      }
      const document = await vscode.workspace.openTextDocument(uri)
      await vscode.window.showTextDocument(document, { preview: false })
    } catch (error: unknown) {
      report(error)
    }
  }
  register('newAssembler', (): Promise<void> => newSourceFile('.mia'))
  register('newMiniLanguage', (): Promise<void> => newSourceFile('.mis'))
  register('newPseudocode', (): Promise<void> => newSourceFile('.pseudo'))
  register('cpu', (): void => open('cpu'))
  register('memory', (): void => open('memory'))
  for (const command of ['run', 'step', 'micro', 'reset'] as const) {
    register(command, async (): Promise<void> => {
      try {
        const result = await send({ type: command })
        if (result.runtimeError) {
          report(new Error(result.runtimeError))
        }
      } catch (error: unknown) {
        report(error)
      }
    })
  }
  let openingViews: Promise<void> | undefined
  async function openMachineViews(editor: vscode.TextEditor): Promise<void> {
    if (openingViews) {
      return openingViews
    }
    openingViews = placeMachineViews(editor)
    try {
      await openingViews
    } finally {
      openingViews = undefined
    }
  }
  async function placeMachineViews(editor: vscode.TextEditor): Promise<void> {
    if (panels.has('cpu') || panels.has('memory')) {
      for (const kind of ['cpu', 'memory'] as const) {
        const panel = panels.get(kind)
        if (!panel || panel.viewColumn !== editor.viewColumn) {
          open(kind)
        }
      }
      return
    }

    try {
      await vscode.commands.executeCommand('workbench.action.newGroupRight')
      open('cpu', vscode.ViewColumn.Active)
      await vscode.commands.executeCommand('workbench.action.newGroupBelow')
      open('memory', vscode.ViewColumn.Active)
    } finally {
      await vscode.window.showTextDocument(editor.document, {
        viewColumn: editor.viewColumn,
        preserveFocus: false
      })
    }
  }

  /**
   * Attaches a parser error to its source document and reports it.
   */
  function reportMachineError(
    editor: vscode.TextEditor,
    error: MachineError
  ): void {
    const document = editor.document
    if (!error.generated) {
      const line = Math.max(0, Math.min(document.lineCount - 1, error.line - 1))
      const column = Math.max(
        0,
        Math.min(document.lineAt(line).text.length, error.column - 1)
      )
      const position = new vscode.Position(line, column)
      diagnostics.set(document.uri, [
        new vscode.Diagnostic(
          new vscode.Range(position, position),
          error.message,
          vscode.DiagnosticSeverity.Error
        )
      ])
      editor.selection = new vscode.Selection(position, position)
      editor.revealRange(new vscode.Range(position, position))
    }
    report(
      new Error(
        `${error.generated ? 'Generierter Assembler: ' : ''}${error.message} (Zeile ${error.line}, Position ${error.column})`
      )
    )
  }
  register('translate', async (): Promise<void> => {
    const editor = vscode.window.activeTextEditor
    const extension = editor
      ? path.extname(editor.document.uri.path).toLowerCase()
      : undefined
    if (!editor || (extension !== '.mis' && extension !== '.pseudo')) {
      vscode.window.showErrorMessage(
        'Minimaschine: Bitte eine .mis- oder .pseudo-Datei im Editor öffnen und aktivieren.'
      )
      return
    }
    const document = editor.document
    diagnostics.delete(document.uri)
    try {
      const result = await send({
        type: 'translate',
        showOnly: true,
        source: document.getText(),
        language: extension === '.mis' ? 'minilanguage' : 'pseudocode'
      })
      if (result.error) {
        reportMachineError(editor, result.error)
        return
      }
      if (result.text === undefined) {
        throw new Error('Übersetzung lieferte keinen Assemblertext')
      }
      const sourceName = document.uri.path.slice(
        document.uri.path.lastIndexOf('/') + 1
      )
      const outputName = `${sourceName.replace(/\.(?:mis|pseudo)$/i, '')}.mia`
      const outputUri = vscode.Uri.joinPath(document.uri, '..', outputName)
      let outputExists = false
      try {
        await vscode.workspace.fs.stat(outputUri)
        outputExists = true
      } catch (error: unknown) {
        if (
          !(error instanceof vscode.FileSystemError) ||
          error.code !== 'FileNotFound'
        ) {
          throw error
        }
      }
      if (outputExists) {
        const answer = await vscode.window.showWarningMessage(
          `Minimaschine: ${outputName} existiert bereits. Überschreiben?`,
          { modal: true },
          'Überschreiben'
        )
        if (answer !== 'Überschreiben') {
          return
        }
      }
      await vscode.workspace.fs.writeFile(
        outputUri,
        Buffer.from(result.text, 'utf8')
      )
      vscode.window.showInformationMessage(
        `Minimaschine: ${outputName} wurde erstellt.`
      )
    } catch (error: unknown) {
      report(error)
    }
  })

  /**
   * Worker requests associated with source-processing commands.
   */
  const actions: Record<string, WorkerRequest> = {
    assemble: { type: 'assemble', keep: false },
    assembleKeep: { type: 'assemble', keep: true },
    showAssembler: { type: 'translate', showOnly: true }
  }
  for (const [command, action] of Object.entries(actions)) {
    register(command, async (): Promise<void> => {
      const editor = vscode.window.activeTextEditor
      if (
        !editor ||
        editor.document.languageId !== 'minimaschine' ||
        !editor.document.fileName.toLowerCase().endsWith('.mia')
      ) {
        vscode.window.showErrorMessage(
          'Minimaschine: Bitte eine .mia-Datei im Editor öffnen und aktivieren.'
        )
        return
      }
      const document = editor.document
      diagnostics.delete(document.uri)
      try {
        const result = await send({ ...action, source: document.getText() })
        if (result.error) {
          reportMachineError(editor, result.error)
        } else if (action.showOnly) {
          const output = await vscode.workspace.openTextDocument({
            language: 'minimaschine',
            content: result.text ?? ''
          })
          await vscode.window.showTextDocument(output, { preview: false })
        } else {
          await openMachineViews(editor)
          vscode.window.showInformationMessage(
            'Minimaschine: Programm geladen.'
          )
        }
      } catch (error: unknown) {
        report(error)
      }
    })
  }
  context.subscriptions.push(diagnostics, {
    dispose(): void {
      disposing = true
      worker.terminate()
      for (const panel of panels.values()) {
        panel.dispose()
      }
    }
  })
}
