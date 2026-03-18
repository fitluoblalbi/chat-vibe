/**
 * PULSE VS Code Extension
 * Phase 5 fills out: file system bridge, editor context sync, two-way IPC.
 * This scaffold registers commands and creates the webview panel.
 */

import * as vscode from 'vscode'
import { PulsePanel } from './PulsePanel'

let panel: PulsePanel | undefined

export function activate(context: vscode.ExtensionContext) {
  console.log('[PULSE] Extension activated')

  // ─── Register commands ───
  context.subscriptions.push(
    vscode.commands.registerCommand('pulse.openPanel', () => {
      panel = PulsePanel.createOrShow(context)
    }),

    vscode.commands.registerCommand('pulse.askAI', () => {
      const editor = vscode.window.activeTextEditor
      if (!editor) return

      const selection = editor.document.getText(editor.selection)
      if (!selection) {
        vscode.window.showInformationMessage('PULSE: Select some code first')
        return
      }

      panel = PulsePanel.createOrShow(context)
      panel.sendMessage({
        type: 'ask',
        selection,
        filePath: editor.document.fileName,
        language: editor.document.languageId,
      })
    }),

    vscode.commands.registerCommand('pulse.editWithAI', () => {
      const editor = vscode.window.activeTextEditor
      if (!editor) return

      const selection = editor.document.getText(editor.selection)
      panel = PulsePanel.createOrShow(context)
      panel.sendMessage({
        type: 'edit',
        selection,
        filePath: editor.document.fileName,
        language: editor.document.languageId,
      })
    }),

    vscode.commands.registerCommand('pulse.toggleVoice', () => {
      panel?.sendMessage({ type: 'toggleVoice' })
    })
  )

  // ─── Auto-sync active editor context to panel ───
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (!editor || !panel) return
      panel.sendMessage({
        type: 'contextUpdate',
        filePath: editor.document.fileName,
        language: editor.document.languageId,
        content: editor.document.getText(),
      })
    }),

    vscode.window.onDidChangeTextEditorSelection((e) => {
      if (!panel) return
      const sel = e.textEditor.document.getText(e.selections[0])
      if (sel.length > 0) {
        panel.sendMessage({ type: 'selectionUpdate', selection: sel })
      }
    })
  )
}

export function deactivate() {
  panel = undefined
}
