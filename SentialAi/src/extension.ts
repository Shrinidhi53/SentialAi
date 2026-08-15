import * as vscode from 'vscode';

import {
  analyzeProject,
  checkBackend,
  checkSandbox,
  collectWorkspaceFiles,
  isSupportedDocument,
  runSandbox,
  stopSandbox,
} from './services';

import {
  Finding,
  SandboxReport,
} from './types';

import { getWebviewHtml } from './webview';

let scanDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const DEBOUNCE_MS = 1500;

// Persistent cache across panel re-opens
let cachedResults: {
  findings: Finding[];
  filesScanned: number;
  fileNames: string[];
} | null = null;

let cachedSandboxReport: SandboxReport | null = null;

/**
 * Virtual document content provider for the sentinelai-fix:// scheme.
 * Uses a simple numeric key to avoid URI encoding mismatches.
 */
let fixDocCounter = 0;
const fixContentStore = new Map<string, string>();

const fixContentProvider: vscode.TextDocumentContentProvider = {
  provideTextDocumentContent(uri: vscode.Uri): string {
    return fixContentStore.get(uri.path) || '';
  },
};

function createFixUri(label: string, content: string): vscode.Uri {
  const key = `/fix-${++fixDocCounter}-${label.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  fixContentStore.set(key, content);
  return vscode.Uri.parse(`sentinelai-fix:${key}`);
}

export async function activate(
  context: vscode.ExtensionContext
): Promise<void> {
  let panel: vscode.WebviewPanel | null = null;

  // Register the virtual fix content provider
  context.subscriptions.push(
    vscode.workspace.registerTextDocumentContentProvider(
      'sentinelai-fix',
      fixContentProvider
    )
  );

  const statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    100
  );

  statusBar.text = '$(shield) SentinelAI';
  statusBar.tooltip = 'Click to open security report';
  statusBar.command = 'sentinelai.openPanel';
  statusBar.show();

  context.subscriptions.push(statusBar);

  function getPanel(): vscode.WebviewPanel {
    if (!panel) {
      panel = vscode.window.createWebviewPanel(
        'sentinelai',
        'SentinelAI — Security Report',
        vscode.ViewColumn.Beside,
        {
          enableScripts: true,
          retainContextWhenHidden: true,
        }
      );

      panel.webview.html = getWebviewHtml();

      panel.onDidDispose(() => {
        panel = null;
      });

      panel.webview.onDidReceiveMessage(async message => {
        if (!panel) {
          return;
        }

        if (message.type === 'ready') {
          if (cachedResults) {
            panel.webview.postMessage({
              type: 'results',
              ...cachedResults,
            });
          }
          if (cachedSandboxReport) {
            panel.webview.postMessage({
              type: 'sandboxResults',
              report: cachedSandboxReport,
            });
          }
        }

        if (message.type === 'requestScan') {
          await scanWorkspace(panel, statusBar);
        }

        // Open a side-by-side diff of vulnerable code vs. fixed code
        if (message.type === 'openDiff') {
          const finding: Finding = message.finding;
          if (finding && finding.fixedCode) {
            try {
              const fileName = finding.file || 'file';
              const leftUri = createFixUri(
                `vulnerable-${fileName}`,
                finding.vulnerableCode || '// Original code not available'
              );
              const rightUri = createFixUri(
                `fixed-${fileName}`,
                finding.fixedCode
              );

              await vscode.commands.executeCommand(
                'vscode.diff',
                leftUri,
                rightUri,
                `🛡️ ${finding.type} — ${fileName} (Vulnerable ↔ Fixed)`
              );
            } catch (err: any) {
              vscode.window.showErrorMessage(
                `SentinelAI: Could not open diff view — ${err.message}`
              );
            }
          } else {
            vscode.window.showWarningMessage(
              'SentinelAI: No fixed code available for this finding.'
            );
          }
        }

        // Apply the fix to the actual workspace file
        if (message.type === 'applyFix') {
          const finding: Finding = message.finding;
          if (finding && finding.vulnerableCode && finding.fixedCode && finding.file) {
            const workspaceFiles = await vscode.workspace.findFiles(
              `**/${finding.file}`,
              '**/node_modules/**',
              1
            );

            if (workspaceFiles.length > 0) {
              const doc = await vscode.workspace.openTextDocument(workspaceFiles[0]);
              const text = doc.getText();
              const vulnerable = finding.vulnerableCode.trim();
              const idx = text.indexOf(vulnerable);

              if (idx !== -1) {
                const edit = new vscode.WorkspaceEdit();
                const start = doc.positionAt(idx);
                const end = doc.positionAt(idx + vulnerable.length);
                edit.replace(workspaceFiles[0], new vscode.Range(start, end), finding.fixedCode);
                await vscode.workspace.applyEdit(edit);
                await doc.save();

                vscode.window.showInformationMessage(
                  `🛡️ SentinelAI: Fix applied to ${finding.file}`
                );
                panel.webview.postMessage({
                  type: 'fixApplied',
                  findingId: finding.id,
                });
              } else {
                vscode.window.showWarningMessage(
                  `🛡️ SentinelAI: Could not locate vulnerable code in ${finding.file}. The file may have been modified.`
                );
                panel.webview.postMessage({
                  type: 'fixFailed',
                  findingId: finding.id,
                  message: 'Vulnerable code pattern not found in file — file may have been modified.',
                });
              }
            } else {
              vscode.window.showErrorMessage(
                `🛡️ SentinelAI: File ${finding.file} not found in workspace.`
              );
              panel.webview.postMessage({
                type: 'fixFailed',
                findingId: finding.id,
                message: `File ${finding.file} not found in workspace.`,
              });
            }
          }
        }

        // Apply ALL fixes at once
        if (message.type === 'applyAllFixes') {
          const findings: Finding[] = message.findings || [];
          const fixable = findings.filter(
            (f: Finding) => f.vulnerableCode && f.fixedCode && f.file && !f.applied
          );

          if (fixable.length === 0) {
            vscode.window.showInformationMessage('SentinelAI: No applicable fixes found.');
            return;
          }

          let applied = 0;
          let failed = 0;

          for (const finding of fixable) {
            try {
              const wFiles = await vscode.workspace.findFiles(
                `**/${finding.file}`,
                '**/node_modules/**',
                1
              );

              if (wFiles.length === 0) {
                failed++;
                continue;
              }

              const doc = await vscode.workspace.openTextDocument(wFiles[0]);
              const text = doc.getText();
              const vulnerable = finding.vulnerableCode!.trim();
              const idx = text.indexOf(vulnerable);

              if (idx === -1) {
                failed++;
                continue;
              }

              const edit = new vscode.WorkspaceEdit();
              const start = doc.positionAt(idx);
              const end = doc.positionAt(idx + vulnerable.length);
              edit.replace(wFiles[0], new vscode.Range(start, end), finding.fixedCode!);
              await vscode.workspace.applyEdit(edit);
              await doc.save();

              applied++;
              panel.webview.postMessage({
                type: 'fixApplied',
                findingId: finding.id,
              });
            } catch {
              failed++;
            }
          }

          vscode.window.showInformationMessage(
            `🛡️ SentinelAI: Applied ${applied} fix(es)` +
            (failed > 0 ? `, ${failed} could not be applied` : '')
          );
        }

        if (message.type === 'runSandbox') {
          await runSandboxAttack(
            panel,
            statusBar,
            message.findings,
            message.mode || 'simulation'
          );
        }

        if (message.type === 'stopSandbox') {
          try {
            await stopSandbox();
          } catch {
            // Preserve existing silent failure behavior.
          }
        }
      });
    } else {
      panel.reveal(vscode.ViewColumn.Beside);
      if (cachedResults) {
        panel.webview.postMessage({
          type: 'results',
          ...cachedResults,
        });
      } else {
        scanWorkspace(panel, statusBar);
      }
      if (cachedSandboxReport) {
        panel.webview.postMessage({
          type: 'sandboxResults',
          report: cachedSandboxReport,
        });
      }
    }

    return panel;
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('sentinelai.openPanel', () => {
      getPanel();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sentinelai.scan', async () => {
      await scanWorkspace(getPanel(), statusBar);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sentinelai.sandbox', () => {
      const currentPanel = getPanel();

      currentPanel.webview.postMessage({
        type: 'showConsent',
      });
    })
  );

  // Debounced scan on save
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(document => {
      if (!isSupportedDocument(document)) {
        return;
      }

      if (scanDebounceTimer) {
        clearTimeout(scanDebounceTimer);
      }

      scanDebounceTimer = setTimeout(async () => {
        scanDebounceTimer = null;
        await scanWorkspace(getPanel(), statusBar);
      }, DEBOUNCE_MS);
    })
  );

  // Auto-open panel and start scan immediately when a workspace is open
  if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
    const autoPanel = getPanel();
    scanWorkspace(autoPanel, statusBar);
  }
}

async function scanWorkspace(
  panel: vscode.WebviewPanel,
  statusBar: vscode.StatusBarItem
): Promise<void> {
  statusBar.text = '$(sync~spin) SentinelAI: Scanning...';

  panel.webview.postMessage({
    type: 'scanning',
  });

  try {
    await checkBackend();
  } catch {
    statusBar.text = '$(shield) SentinelAI';

    panel.webview.postMessage({
      type: 'error',
      message:
        'Backend not running. Open a terminal in the BACKEND folder and run: node server.js',
    });

    return;
  }

  // Stage 1: Collecting files
  panel.webview.postMessage({
    type: 'scanStage',
    stage: 1,
    message: 'Collecting workspace files & running static analysis...',
  });

  let files;

  try {
    files = await collectWorkspaceFiles();
  } catch (error: unknown) {
    statusBar.text = '$(shield) SentinelAI';

    const message =
      error instanceof Error
        ? error.message
        : 'Unknown file-reading error';

    panel.webview.postMessage({
      type: 'error',
      message: `Could not read workspace files: ${message}`,
    });

    return;
  }

  if (files.length === 0) {
    statusBar.text = '$(shield) SentinelAI';

    panel.webview.postMessage({
      type: 'noFiles',
    });

    return;
  }

  // Stage 2: AI analysis
  panel.webview.postMessage({
    type: 'scanStage',
    stage: 2,
    message: 'Running AI security analysis & vulnerability modeling...',
  });

  try {
    const response = await analyzeProject(files);

    const { findings, filesScanned } = response;

    const fileNames = files.map((file: { path: any }) => file.path);

    // Cache scan results so webview always retains state
    cachedResults = {
      findings,
      filesScanned,
      fileNames,
    };

    // Stage 3: Results ready
    panel.webview.postMessage({
      type: 'scanStage',
      stage: 3,
      message: 'Generating exploit commands & remediation report...',
    });

    statusBar.text =
      findings.length > 0
        ? `$(warning) SentinelAI: ${findings.length} issue${findings.length > 1 ? 's' : ''
        }`
        : '$(check) SentinelAI: Clean';

    panel.webview.postMessage({
      type: 'results',
      findings,
      filesScanned,
      fileNames,
    });
  } catch (error: unknown) {
    statusBar.text = '$(shield) SentinelAI';

    const message =
      error instanceof Error
        ? error.message
        : 'Unknown analysis error';

    panel.webview.postMessage({
      type: 'error',
      message: `Analysis failed: ${message}`,
    });
  }
}

async function runSandboxAttack(
  panel: vscode.WebviewPanel,
  statusBar: vscode.StatusBarItem,
  findings: Finding[],
  mode: string = 'simulation'
): Promise<void> {
  try {
    await checkSandbox();
  } catch (error: any) {
    panel.webview.postMessage({
      type: 'sandboxError',
      message:
        error.response?.data?.error ||
        'Docker not available. Install Docker Desktop and ensure it is running.',
    });

    return;
  }

  statusBar.text = '$(debug-alt) SentinelAI: Attack running...';

  panel.webview.postMessage({
    type: 'sandboxStarted',
  });

  try {
    const report: SandboxReport = await runSandbox(findings, mode);

    cachedSandboxReport = report;

    statusBar.text = `$(warning) SentinelAI: ${findings.length} issues`;

    panel.webview.postMessage({
      type: 'sandboxResults',
      report,
    });
  } catch (error: any) {
    statusBar.text = `$(warning) SentinelAI: ${findings.length} issues`;

    panel.webview.postMessage({
      type: 'sandboxError',
      message: `Attack demo failed: ${error.message}`,
    });
  }
}

export function deactivate(): void { }