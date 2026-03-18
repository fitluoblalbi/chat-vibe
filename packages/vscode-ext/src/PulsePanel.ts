import * as vscode from 'vscode'
import * as path from 'path'
import * as fs from 'fs'

type PanelMessage = Record<string, unknown> & { type: string }

export class PulsePanel {
  public static currentPanel: PulsePanel | undefined
  private readonly _panel: vscode.WebviewPanel
  private readonly _context: vscode.ExtensionContext
  private _disposables: vscode.Disposable[] = []

  private constructor(panel: vscode.WebviewPanel, context: vscode.ExtensionContext) {
    this._panel = panel
    this._context = context

    this._panel.webview.html = this._getHtml()
    this._panel.onDidDispose(() => this.dispose(), null, this._disposables)

    // Handle messages from the webview (React app → VS Code)
    this._panel.webview.onDidReceiveMessage(
      (msg: PanelMessage) => this._handleWebviewMessage(msg),
      null,
      this._disposables
    )
  }

  public static createOrShow(context: vscode.ExtensionContext): PulsePanel {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined

    if (PulsePanel.currentPanel) {
      PulsePanel.currentPanel._panel.reveal(column)
      return PulsePanel.currentPanel
    }

    const panel = vscode.window.createWebviewPanel(
      'pulseAI',
      'PULSE AI',
      column ?? vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: true, // keep React state when panel is hidden
        localResourceRoots: [
          vscode.Uri.file(path.join(context.extensionPath, 'dist')),
          vscode.Uri.file(path.join(context.extensionPath, '..', 'web', 'dist')),
        ],
      }
    )

    PulsePanel.currentPanel = new PulsePanel(panel, context)
    return PulsePanel.currentPanel
  }

  public sendMessage(msg: PanelMessage) {
    this._panel.webview.postMessage(msg)
  }

  private _handleWebviewMessage(msg: PanelMessage) {
    switch (msg.type) {
      case 'applyEdit': {
        // AI suggested an edit — apply it to the active editor
        const editor = vscode.window.activeTextEditor
        if (!editor || typeof msg.content !== 'string') return
        editor.edit((editBuilder) => {
          const fullRange = new vscode.Range(
            editor.document.positionAt(0),
            editor.document.positionAt(editor.document.getText().length)
          )
          editBuilder.replace(fullRange, msg.content as string)
        })
        vscode.window.showInformationMessage('✓ PULSE applied AI edit')
        break
      }

      case 'readFile': {
        if (typeof msg.path !== 'string') return
        try {
          const content = fs.readFileSync(msg.path, 'utf-8')
          this._panel.webview.postMessage({ type: 'fileContent', path: msg.path, content })
        } catch (e) {
          this._panel.webview.postMessage({ type: 'fileError', path: msg.path, error: String(e) })
        }
        break
      }

      case 'openFile': {
        if (typeof msg.path !== 'string') return
        vscode.workspace.openTextDocument(msg.path).then((doc) => {
          vscode.window.showTextDocument(doc)
        })
        break
      }

      case 'showInfo': {
        if (typeof msg.message === 'string') vscode.window.showInformationMessage(msg.message)
        break
      }
    }
  }

  private _getHtml(): string {
    const config = vscode.workspace.getConfiguration('pulse')
    const apiEndpoint = config.get<string>('apiEndpoint', 'https://api.pulse.dev')

    // In production, load the built web app from the extension's bundled assets
    // In dev, load from the Vite dev server
    const isDev = process.env.NODE_ENV === 'development'
    const webAppUrl = isDev ? 'http://localhost:5173' : apiEndpoint

    return /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    script-src 'unsafe-inline' ${isDev ? 'http://localhost:5173' : "'self'"};
    style-src 'unsafe-inline';
    connect-src ${webAppUrl} ws://localhost:* wss:;
    frame-src ${webAppUrl};
    img-src data: https:;
    font-src 'self' https://fonts.gstatic.com;
  " />
  <title>PULSE AI</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { height: 100%; background: #06070d; }
    iframe { width: 100%; height: 100vh; border: none; }
  </style>
</head>
<body>
  <script>
    // Signal to the web app that it's running inside VS Code
    window.__PULSE_VSCODE__ = true;

    // Bridge: forward VS Code → webview messages into the iframe
    window.addEventListener('message', (e) => {
      const iframe = document.getElementById('pulse-frame');
      if (!iframe) return;
      if (e.source === window) {
        // From VS Code extension host → forward to iframe
        iframe.contentWindow?.postMessage(e.data, '*');
      } else {
        // From iframe → forward to VS Code extension host
        const vscode = acquireVsCodeApi();
        vscode.postMessage(e.data);
      }
    });
  </script>
  <iframe
    id="pulse-frame"
    src="${webAppUrl}"
    allow="microphone"
    title="PULSE AI IDE"
  ></iframe>
</body>
</html>`
  }

  public dispose() {
    PulsePanel.currentPanel = undefined
    this._panel.dispose()
    while (this._disposables.length) {
      const d = this._disposables.pop()
      d?.dispose()
    }
  }
}
