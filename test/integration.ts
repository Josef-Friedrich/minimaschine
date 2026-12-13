'use strict';
export {};

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const vscode = require('vscode');

async function run() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'minimaschine-test-'));
  const filename = path.join(dir, 'test.mia');
  const original = 'programm Test\nvar x: GANZZAHL\nx = 1\nendeprogramm\n';
  await fs.writeFile(filename, original);
  try {
    const document = await vscode.workspace.openTextDocument(filename);
    await vscode.window.showTextDocument(document);
    async function replace(text) {
      const edit = new vscode.WorkspaceEdit();
      const end = document.positionAt(document.getText().length);
      edit.replace(document.uri, new vscode.Range(new vscode.Position(0, 0), end), text);
      assert.equal(await vscode.workspace.applyEdit(edit), true);
    }
    await replace(original.replace('x = 1', 'x = 7'));
    assert.equal(document.isDirty, true);
    await vscode.commands.executeCommand('minimaschine.showAssembler');
    const generated = vscode.window.activeTextEditor.document;
    assert.equal(generated.isUntitled, true);
    assert.match(generated.getText(), /LOADI\s+7/);
    assert.equal(await fs.readFile(filename, 'utf8'), original);
    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');
    await vscode.window.showTextDocument(document);
    await replace('LOADI 7\nSTORE 20\nHALT\n');
    await vscode.commands.executeCommand('minimaschine.assemble');
    await vscode.commands.executeCommand('minimaschine.assembleKeep');
    await replace('HALT\nQUATSCH\n');
    await vscode.commands.executeCommand('minimaschine.assemble');
    assert.equal(vscode.languages.getDiagnostics(document.uri)[0].range.start.line, 1);
    await replace(original.replace('x = 1', 'x = 7'));
    await vscode.commands.executeCommand('minimaschine.translate');
    await vscode.commands.executeCommand('minimaschine.cpu');
    await vscode.commands.executeCommand('minimaschine.memory');
    await new Promise(resolve => setTimeout(resolve, 1500));
    const tabs = vscode.window.tabGroups.all.flatMap(group => group.tabs);
    const cpu = tabs.find(tab => tab.label === 'Minimaschine: CPU');
    assert.ok(cpu);
    assert.ok(tabs.some(tab => tab.label === 'Minimaschine: Speicher'));
    await vscode.window.tabGroups.close(cpu);
    await vscode.commands.executeCommand('minimaschine.cpu');
    await new Promise(resolve => setTimeout(resolve, 1500));
    assert.ok(vscode.window.tabGroups.all.flatMap(group => group.tabs).some(tab => tab.label === 'Minimaschine: CPU'));
    await vscode.window.showTextDocument(document);
    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');
    console.log('VS Code integration test passed');
  } finally {
    await fs.unlink(filename);
    await fs.rmdir(dir);
  }
}

module.exports = { run };
