export function getWebviewHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>SentinelAI</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
    background:var(--vscode-editor-background);
    color:var(--vscode-editor-foreground);
    padding:16px;font-size:13px;line-height:1.5;
  }
  .header-bar{
    display:flex;align-items:center;justify-content:space-between;
    margin-bottom:16px;padding-bottom:12px;
    border-bottom:1px solid var(--vscode-panel-border);
  }
  .header-title{display:flex;align-items:center;gap:8px}
  .header-title h1{font-size:16px;font-weight:700}
  .sub{color:var(--vscode-descriptionForeground);font-size:11px;margin-top:2px}
  
  .btn{
    padding:6px 14px;border-radius:4px;border:none;
    font-size:11px;font-weight:600;cursor:pointer;
    display:inline-flex;align-items:center;gap:6px;
    transition:all 0.15s ease;
  }
  .btn-primary{background:var(--vscode-button-background);color:var(--vscode-button-foreground)}
  .btn-primary:hover{background:var(--vscode-button-hoverBackground)}
  .btn-secondary{background:var(--vscode-button-secondaryBackground,#333);color:var(--vscode-button-secondaryForeground,#ccc)}
  .btn-secondary:hover{opacity:.85}
  .btn-danger{background:#f14c4c;color:#fff}
  .btn-danger:hover{background:#d33838}
  .btn-success{background:#23d18b;color:#111;font-weight:700}
  .btn-success:hover{background:#1eb879}
  .btn-outline{background:transparent;border:1px solid var(--vscode-panel-border);color:var(--vscode-editor-foreground)}
  .btn-outline:hover{background:var(--vscode-list-hoverBackground)}
  
  .state{
    padding:32px 20px;text-align:center;
    border:1px dashed var(--vscode-panel-border);
    border-radius:8px;
    color:var(--vscode-descriptionForeground);
    background:var(--vscode-editor-inactiveSelectionBackground);
  }
  .spin{display:inline-block;animation:spin 1s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  
  .summary{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;align-items:center}
  .pill{
    padding:3px 10px;border-radius:20px;
    font-size:11px;font-weight:600;letter-spacing:.3px;
  }
  .pill.High  {background:rgba(241,76,76,0.15);color:#f14c4c;border:1px solid rgba(241,76,76,0.4)}
  .pill.Medium{background:rgba(204,167,0,0.15);color:#cca700;border:1px solid rgba(204,167,0,0.4)}
  .pill.Low   {background:rgba(55,148,255,0.15);color:#3794ff;border:1px solid rgba(55,148,255,0.4)}
  
  .card{
    border:1px solid var(--vscode-panel-border);
    border-radius:6px;margin-bottom:12px;overflow:hidden;
    background:var(--vscode-editor-background);
  }
  .card-head{
    display:flex;align-items:center;gap:10px;
    padding:10px 14px;cursor:pointer;user-select:none;
    background:var(--vscode-editor-inactiveSelectionBackground);
    transition:background 0.15s;
  }
  .card-head:hover{background:var(--vscode-list-hoverBackground)}
  .badge{
    font-size:10px;font-weight:700;padding:2px 7px;
    border-radius:3px;text-transform:uppercase;letter-spacing:.4px;
  }
  .badge.High  {background:rgba(241,76,76,0.2);color:#f14c4c;border:1px solid rgba(241,76,76,0.4)}
  .badge.Medium{background:rgba(204,167,0,0.2);color:#cca700;border:1px solid rgba(204,167,0,0.4)}
  .badge.Low   {background:rgba(55,148,255,0.2);color:#3794ff;border:1px solid rgba(55,148,255,0.4)}
  
  .card-title{font-weight:600;flex:1;font-size:13px;display:flex;align-items:center;gap:8px}
  .card-file{font-size:11px;color:var(--vscode-descriptionForeground);font-family:monospace}
  .card-body{padding:14px;display:none;border-top:1px solid var(--vscode-panel-border)}
  .card-body.open{display:block}
  
  .label{
    font-size:10px;text-transform:uppercase;letter-spacing:.7px;
    font-weight:700;color:var(--vscode-descriptionForeground);
    margin:14px 0 6px;
  }
  .label:first-child{margin-top:0}
  
  .code-block{
    font-family:Consolas, Monaco, 'Courier New', monospace;
    font-size:11px;background:rgba(0,0,0,0.25);
    padding:10px;border-radius:4px;border:1px solid var(--vscode-panel-border);
    white-space:pre-wrap;word-break:break-all;margin-top:4px;
    max-height:220px;overflow-y:auto;line-height:1.4;
  }
  
  .step{display:flex;gap:10px;margin-bottom:6px;align-items:flex-start}
  .step-n{
    width:18px;height:18px;border-radius:50%;flex-shrink:0;
    background:rgba(241,76,76,0.2);color:#f14c4c;
    font-size:10px;font-weight:700;
    display:flex;align-items:center;justify-content:center;
    margin-top:2px;
  }
  .fix-box{
    background:var(--vscode-textBlockQuote-background);
    border-left:3px solid #3794ff;
    border-radius:0 4px 4px 0;
    padding:10px 12px;font-size:12px;
  }
  .clean{
    padding:24px;border:1px solid rgba(35,209,139,0.4);
    border-radius:8px;background:rgba(35,209,139,0.1);
    color:#23d18b;text-align:center;font-weight:500;
  }
  .meta{color:var(--vscode-descriptionForeground);font-size:11px;margin-bottom:12px}

  /* Diff viewer */
  .diff-section{
    margin-top:14px;padding:14px;
    background:rgba(0,0,0,0.15);
    border-radius:6px;border:1px solid var(--vscode-panel-border);
  }
  .diff-header{
    font-size:11px;font-weight:700;text-transform:uppercase;
    letter-spacing:.6px;color:#3794ff;margin-bottom:10px;
  }
  .diff-block{
    font-family:Consolas, Monaco, 'Courier New', monospace;
    font-size:11px;border-radius:4px;overflow:hidden;
    border:1px solid var(--vscode-panel-border);
    max-height:260px;overflow-y:auto;
  }
  .diff-line{padding:3px 10px;white-space:pre-wrap;word-break:break-all;line-height:1.4;display:flex;gap:10px}
  .diff-line-num{color:var(--vscode-descriptionForeground);user-select:none;min-width:16px;text-align:right;font-weight:700}
  .diff-del{background:rgba(241,76,76,0.12);color:#f14c4c;border-left:3px solid #f14c4c}
  .diff-add{background:rgba(35,209,139,0.12);color:#23d18b;border-left:3px solid #23d18b}
  .diff-actions{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;align-items:center}

  .confirm-box{
    margin-top:12px;padding:12px 14px;
    background:rgba(204,167,0,0.08);border:1px solid rgba(204,167,0,0.4);
    border-radius:6px;display:none;
  }
  .confirm-box.open{display:block}
  .confirm-title{font-weight:700;font-size:12px;color:#cca700;margin-bottom:6px}

  .applied-badge{
    display:inline-flex;align-items:center;gap:6px;
    background:rgba(35,209,139,0.18);color:#23d18b;
    border:1px solid rgba(35,209,139,0.4);padding:5px 12px;
    border-radius:6px;font-size:11px;font-weight:700;
  }

  /* Scan progress */
  .scan-progress{
    text-align:left;padding:20px;
    border:1px solid #3794ff;background:rgba(55,148,255,0.06);
    border-radius:8px;
  }
  .scan-progress-header{display:flex;align-items:center;gap:12px;margin-bottom:16px}
  .scan-step{
    display:flex;align-items:center;gap:12px;font-size:12px;
    padding:10px 14px;border-radius:6px;margin-bottom:6px;
    border:1px solid transparent;
  }
  .scan-step.active{background:rgba(55,148,255,0.12);border-color:#3794ff}
  .scan-step.done{background:rgba(35,209,139,0.08)}
  .scan-step.queued{opacity:.5}
  .scan-step-label{font-weight:700;flex:1}
  .scan-step-status{font-size:10px;font-weight:700}

  /* Attack Payload & Script styling */
  .attack-section{
    margin-top:12px;padding:12px;
    background:var(--vscode-textBlockQuote-background);
    border-radius:6px;border-left:3px solid #f14c4c;
  }
  .attack-section-title{
    font-size:11px;font-weight:700;text-transform:uppercase;
    letter-spacing:.7px;margin-bottom:8px;color:#f14c4c;
    display:flex;align-items:center;gap:6px;
  }
  .payload-item{margin-bottom:8px}
  .payload-item:last-child{margin-bottom:0}
  .payload-box{
    font-family:Consolas, Monaco, monospace;font-size:11px;
    background:rgba(0,0,0,0.3);padding:6px 10px;
    border-radius:4px;display:flex;justify-content:space-between;
    align-items:center;gap:10px;border:1px solid rgba(255,255,255,0.05);
  }
  .payload-text{flex:1;word-break:break-all}
  .copy-btn{
    background:var(--vscode-button-secondaryBackground,#333);
    color:var(--vscode-button-secondaryForeground,#ccc);
    border:none;padding:3px 8px;border-radius:3px;
    font-size:10px;cursor:pointer;font-weight:600;flex-shrink:0;
  }
  .copy-btn:hover{background:var(--vscode-button-hoverBackground);color:#fff}
  .attack-type-badge{
    display:inline-block;padding:2px 6px;border-radius:3px;
    font-size:9px;font-weight:700;text-transform:uppercase;
    background:rgba(241,76,76,0.2);color:#f14c4c;margin-left:6px;
  }

  /* Consent Box */
  .consent{
    padding:18px;border:1px solid rgba(204,167,0,0.4);
    border-radius:8px;background:rgba(204,167,0,0.08);
    margin-bottom:16px;
  }
  .consent-title{font-weight:700;font-size:13px;margin-bottom:8px;color:#cca700;display:flex;align-items:center;gap:6px}
  .mode-selection{
    margin:12px 0;padding:12px;
    background:var(--vscode-editor-background);
    border-radius:6px;border:1px solid var(--vscode-panel-border);
  }
  .mode-options{display:flex;gap:10px;flex-wrap:wrap}
  .mode-option{flex:1;min-width:140px}
  .mode-option input{display:none}
  .mode-option label{
    display:block;padding:10px;
    background:var(--vscode-button-secondaryBackground);
    color:var(--vscode-button-secondaryForeground);
    border:2px solid transparent;border-radius:6px;
    cursor:pointer;font-size:11px;text-align:center;
  }
  .mode-option input:checked + label{
    border-color:#3794ff;background:rgba(55,148,255,0.12);
    color:#3794ff;font-weight:700;
  }

  /* Mock Browser Simulator Component */
  .mock-browser{
    border:1px solid var(--vscode-panel-border);
    border-radius:8px;overflow:hidden;margin-top:14px;
    background:#1e1e1e;box-shadow:0 4px 16px rgba(0,0,0,0.3);
  }
  .mock-browser-bar{
    background:#2d2d2d;padding:8px 12px;
    display:flex;align-items:center;gap:12px;
    border-bottom:1px solid #3c3c3c;
  }
  .mock-dots{display:flex;gap:6px}
  .mock-dot{width:10px;height:10px;border-radius:50%}
  .mock-dot.r{background:#ff5f56}
  .mock-dot.y{background:#ffbd2e}
  .mock-dot.g{background:#27c93f}
  .mock-url{
    flex:1;background:#1e1e1e;color:#ccc;
    font-family:monospace;font-size:11px;padding:4px 10px;
    border-radius:4px;border:1px solid #3c3c3c;
    display:flex;align-items:center;gap:6px;
  }
  .status-pill{
    font-size:9px;font-weight:700;padding:2px 8px;border-radius:10px;
    text-transform:uppercase;
  }
  .status-pill.green{background:rgba(39,201,63,0.2);color:#27c93f;border:1px solid rgba(39,201,63,0.4)}
  .status-pill.red{background:rgba(255,95,86,0.2);color:#ff5f56;border:1px solid rgba(255,95,86,0.4)}
  
  .mock-viewport{padding:16px;background:#181818;min-height:160px;color:#eee}
  .mock-app-header{border-bottom:1px solid #333;padding-bottom:10px;margin-bottom:12px}
  .mock-app-header h2{font-size:14px;color:#3794ff;display:flex;align-items:center;gap:6px}
  
  .leak-banner{
    border:2px solid #f14c4c;background:rgba(241,76,76,0.15);
    color:#f14c4c;padding:12px;border-radius:6px;margin-top:10px;
  }
  .leak-banner h4{font-size:12px;font-weight:700;margin-bottom:6px;display:flex;align-items:center;gap:6px}
  .leak-code{
    font-family:monospace;font-size:10px;background:rgba(0,0,0,0.4);
    padding:8px;border-radius:4px;color:#fff;word-break:break-all;
  }

  /* Log & Event Timeline */
  .timeline{margin-top:14px}
  .log-entry{
    padding:10px 12px;margin-bottom:6px;border-radius:6px;
    background:var(--vscode-editor-inactiveSelectionBackground);
    border-left:3px solid #666;font-size:11px;
  }
  .log-entry.s1{border-left-color:#3794ff}
  .log-entry.s2{border-left-color:#3794ff}
  .log-entry.s3{border-left-color:#cca700}
  .log-entry.s4{border-left-color:#f14c4c}
  .log-entry.s5{border-left-color:#f14c4c}
  .log-title{font-weight:700;font-size:11px;color:var(--vscode-editor-foreground)}

  .attack-card{
    border:1px solid var(--vscode-panel-border);
    border-radius:6px;margin-bottom:8px;padding:12px;
    background:var(--vscode-editor-background);
  }
  .attack-card.success{border-left:4px solid #f14c4c}
  .attack-card.fail{border-left:4px solid #23d18b}
  .attack-tool{font-weight:700;font-size:12px;margin-bottom:4px;display:flex;align-items:center;gap:6px}
  .attack-evidence{font-size:11px;color:var(--vscode-descriptionForeground);margin-top:4px}
  .attack-payload-badge{
    font-family:monospace;font-size:10px;
    background:rgba(0,0,0,0.25);padding:3px 6px;border-radius:3px;
    margin-top:4px;display:inline-block;word-break:break-all;
  }
</style>
</head>
<body>

<div class="header-bar">
  <div class="header-title">
    <h1>🛡️ SentinelAI</h1>
  </div>
  <div>
    <button class="btn btn-primary" id="btn-scan"><span>⚡</span> Scan Workspace</button>
  </div>
</div>

<div id="root">
  <div class="state">
    <p>Waiting for workspace scan...</p>
    <button class="btn btn-primary" style="margin-top:12px" onclick="triggerScan()">Start Security Scan</button>
  </div>
</div>

<div id="sandbox-root"></div>

<script>
const vscode = acquireVsCodeApi();
const root = document.getElementById('root');
const sandboxRoot = document.getElementById('sandbox-root');

let lastFindings = [];

// Notify extension that webview is loaded and ready to receive state
vscode.postMessage({ type: 'ready' });

document.getElementById('btn-scan').addEventListener('click', triggerScan);

function triggerScan() {
  vscode.postMessage({ type: 'requestScan' });
}

// Copy button event delegate (avoids quote escaping syntax errors)
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-copy]');
  if (btn) {
    const text = btn.getAttribute('data-copy');
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.innerText;
      btn.innerText = 'Copied!';
      setTimeout(() => { btn.innerText = orig; }, 1500);
    }).catch(err => {
      console.error('Clipboard copy failed:', err);
    });
  }
});

window.addEventListener('message', e => {
  const msg = e.data;

  if (msg.type === 'scanning') {
    root.innerHTML = '<div class="state"><span class="spin">&#x27F3;</span>&nbsp; Scanning workspace & analyzing security findings...</div>';
    sandboxRoot.innerHTML = '';
    return;
  }

  if (msg.type === 'scanStage') {
    renderScanProgress(msg.stage, msg.message);
    return;
  }

  if (msg.type === 'error') {
    root.innerHTML = '<div class="state" style="color:#f14c4c;border-color:#f14c4c44">' + esc(msg.message) + '</div>';
    return;
  }

  if (msg.type === 'noFiles') {
    root.innerHTML = '<div class="state">No supported source files found in workspace.</div>';
    return;
  }

  if (msg.type === 'results') {
    const { findings, filesScanned } = msg;
    lastFindings = findings || [];

    if (!findings || findings.length === 0) {
      root.innerHTML =
        '<p class="meta">Scanned ' + filesScanned + ' file(s)</p>' +
        '<div class="clean">&#x2713;&nbsp; No vulnerabilities detected</div>';
      sandboxRoot.innerHTML = '';
      return;
    }

    const high   = findings.filter(f => f.severity === 'High').length;
    const medium = findings.filter(f => f.severity === 'Medium').length;
    const low    = findings.filter(f => f.severity === 'Low').length;

    let html = '<div class="summary">';
    html += '<span class="meta" style="margin:0;margin-right:8px">Scanned ' + filesScanned + ' file(s) &mdash; ' + findings.length + ' issue(s)</span>';
    if (high)   html += '<span class="pill High">'   + high   + ' High</span>';
    if (medium) html += '<span class="pill Medium">' + medium + ' Medium</span>';
    if (low)    html += '<span class="pill Low">'    + low    + ' Low</span>';
    html += '<button class="btn btn-success" style="margin-left:auto;font-size:10px" onclick="applyAllFixes()">⚡ Apply All Fixes</button>';
    html += '<button class="btn btn-danger" style="font-size:10px" onclick="showConsentBox()">🛡️ Run Attack Sandbox</button>';
    html += '</div>';

    findings.forEach((f, i) => {
      html += '<div class="card">';
      html += '<div class="card-head" onclick="toggleCard(' + i + ')">';
      html += '<span class="badge ' + esc(f.severity) + '">' + esc(f.severity) + '</span>';
      html += '<span class="card-title">' + esc(f.type);
      if (f.attackType) {
        html += '<span class="attack-type-badge">' + esc(f.attackType) + '</span>';
      }
      html += '</span>';
      html += '<span class="card-file">' + esc(f.file) + (f.line ? ' : L' + esc(f.line) : '') + '</span>';
      html += '</div>';
      html += '<div class="card-body" id="card-' + i + '">';

      html += '<div class="label">Vulnerability Root Cause</div>';
      html += '<p>' + esc(f.explanation) + '</p>';

      if (f.vulnerableCode) {
        html += '<div class="label">Vulnerable Code Context</div>';
        html += '<div class="code-block">' + esc(f.vulnerableCode) + '</div>';
      }

      if (f.attackStory && f.attackStory.length) {
        html += '<div class="label">Attacker Exploitation Steps</div>';
        f.attackStory.forEach((step, si) => {
          html += '<div class="step"><span class="step-n">' + (si+1) + '</span><span>' + esc(step) + '</span></div>';
        });
      }

      if (f.attackPayloads && f.attackPayloads.length > 0) {
        html += '<div class="attack-section">';
        html += '<div class="attack-section-title">🔥 Targeted Exploit Payloads</div>';
        f.attackPayloads.forEach((payload, pi) => {
          html += '<div class="payload-item">';
          html += '<div class="payload-box">';
          html += '<span class="payload-text"><code>' + esc(payload) + '</code></span>';
          html += '<button class="copy-btn" data-copy="' + esc(payload) + '">Copy</button>';
          html += '</div>';
          html += '</div>';
        });
        html += '</div>';
      }

      if (f.attackScript) {
        html += '<div class="attack-section">';
        html += '<div class="attack-section-title">📱 Proof-of-Concept Exploit Script</div>';
        html += '<div class="payload-box">';
        html += '<span class="payload-text"><code>' + esc(f.attackScript) + '</code></span>';
        html += '<button class="copy-btn" data-copy="' + esc(f.attackScript) + '">Copy</button>';
        html += '</div>';
        html += '</div>';
      }

      html += '<div class="label">Remediation & Fix</div>';
      html += '<div class="fix-box">' + esc(f.fix) + '</div>';

      if (f.fixedCode) {
        html += '<div class="label">Secure Code Example</div>';
        html += '<div class="code-block" style="border-left:3px solid #23d18b">' + esc(f.fixedCode) + '</div>';
      }

      // Interactive diff & apply section
      if (f.fixedCode || f.vulnerableCode) {
        html += '<div class="diff-section">';
        html += '<div class="diff-header">📝 Proposed Code Changes</div>';

        html += '<div class="diff-block">';
        if (f.vulnerableCode) {
          f.vulnerableCode.split('\\n').forEach(line => {
            html += '<div class="diff-line diff-del"><span class="diff-line-num">-</span><span>' + esc(line) + '</span></div>';
          });
        }
        if (f.fixedCode) {
          f.fixedCode.split('\\n').forEach(line => {
            html += '<div class="diff-line diff-add"><span class="diff-line-num">+</span><span>' + esc(line) + '</span></div>';
          });
        }
        html += '</div>';

        html += '<div class="diff-actions" id="diff-actions-' + i + '">';
        if (f.applied) {
          html += '<span class="applied-badge">✅ Fix Applied to ' + esc(f.file) + '</span>';
        } else {
          html += '<button class="btn btn-success" onclick="toggleConfirmBox(' + i + ')">⚡ Apply Changes to Code</button>';
        }
        html += '<button class="btn btn-outline" onclick="openDiffInEditor(' + i + ')">👁️ View Side-by-Side in Editor</button>';
        html += '</div>';

        html += '<div class="confirm-box" id="confirm-box-' + i + '">';
        html += '<div class="confirm-title">❓ Apply these secure changes to your workspace file?</div>';
        html += '<p style="margin-bottom:10px;font-size:11px">This will update <b>' + esc(f.file) + '</b>' + (f.line ? ' at Line ' + esc(f.line) : '') + ' with the secure code above.</p>';
        html += '<div style="display:flex;gap:8px">';
        html += '<button class="btn btn-success" onclick="applyFix(' + i + ')">✅ Yes, Apply Fix</button>';
        html += '<button class="btn btn-secondary" onclick="toggleConfirmBox(' + i + ')">Cancel</button>';
        html += '</div>';
        html += '</div>';

        html += '</div>';
      }

      html += '</div></div>';
    });

    root.innerHTML = html;
    return;
  }

  // Fix applied successfully
  if (msg.type === 'fixApplied') {
    const targetIdx = lastFindings.findIndex(f => f.id === msg.findingId);
    if (targetIdx !== -1) {
      lastFindings[targetIdx].applied = true;
      const actionsElem = document.getElementById('diff-actions-' + targetIdx);
      if (actionsElem) {
        actionsElem.innerHTML =
          '<span class="applied-badge">✅ Fix Applied to ' + esc(lastFindings[targetIdx].file) + '</span>' +
          '<button class="btn btn-outline" onclick="openDiffInEditor(' + targetIdx + ')">👁️ View Side-by-Side in Editor</button>';
      }
      const confirmElem = document.getElementById('confirm-box-' + targetIdx);
      if (confirmElem) {
        confirmElem.classList.remove('open');
      }
    }
    return;
  }

  if (msg.type === 'fixFailed') {
    const targetIdx = lastFindings.findIndex(f => f.id === msg.findingId);
    const confirmElem = targetIdx !== -1 ? document.getElementById('confirm-box-' + targetIdx) : null;
    if (confirmElem) {
      confirmElem.innerHTML =
        '<div class="confirm-title" style="color:#f14c4c">❌ Fix could not be applied</div>' +
        '<p style="font-size:11px">' + esc(msg.message || 'Unknown error') + '</p>';
      confirmElem.classList.add('open');
    }
    return;
  }

  /* ---- Sandbox messages ---- */

  if (msg.type === 'showConsent') {
    showConsentBox();
    return;
  }

  if (msg.type === 'sandboxStarted') {
    sandboxRoot.innerHTML =
      '<div class="state"><span class="spin">&#x27F3;</span>&nbsp; Spinning up isolated Docker sandbox & executing exploit attacks...</div>';
    return;
  }

  if (msg.type === 'sandboxResults') {
    renderSandboxReport(msg.report);
    return;
  }

  if (msg.type === 'sandboxError') {
    sandboxRoot.innerHTML = '<div class="state" style="color:#f14c4c;border-color:#f14c4c44">' + esc(msg.message) + '</div>';
    return;
  }
});

/* ---- Apply All Fixes ---- */

function applyAllFixes() {
  const fixable = lastFindings.filter(f => f.fixedCode && f.vulnerableCode && f.file && !f.applied);
  if (fixable.length === 0) {
    return;
  }
  vscode.postMessage({ type: 'applyAllFixes', findings: lastFindings });
}

/* ---- Scan progress widget ---- */

function renderScanProgress(stage, message) {
  const s = stage || 1;
  const msg = message || 'Scanning...';

  let html = '<div class="scan-progress">';
  html += '<div class="scan-progress-header">';
  html += '<span class="spin" style="font-size:20px;color:#3794ff">&#x27F3;</span>';
  html += '<div>';
  html += '<div style="font-weight:700;font-size:14px">Security Audit In Progress</div>';
  html += '<div style="font-size:11px;color:var(--vscode-descriptionForeground)">' + esc(msg) + '</div>';
  html += '</div></div>';

  const steps = [
    { label: 'Workspace Collection & Static Analysis', icon: '⚡', doneIcon: '✅' },
    { label: 'AI Vulnerability Analysis & Attack Modeling', icon: '🧠', doneIcon: '✅' },
    { label: 'Exploit Commands & Remediation Synthesis', icon: '🛡️', doneIcon: '✅' },
  ];

  steps.forEach((step, i) => {
    const n = i + 1;
    const cls = s > n ? 'done' : s === n ? 'active' : 'queued';
    const icon = s > n ? step.doneIcon : step.icon;
    const status = s > n ? 'COMPLETED' : s === n ? 'IN PROGRESS' : 'QUEUED';
    const statusColor = s > n ? '#23d18b' : s === n ? '#3794ff' : 'var(--vscode-descriptionForeground)';

    html += '<div class="scan-step ' + cls + '">';
    html += '<span style="font-size:14px">' + icon + '</span>';
    html += '<span class="scan-step-label">Step ' + n + ': ' + step.label + '</span>';
    html += '<span class="scan-step-status" style="color:' + statusColor + '">' + status + '</span>';
    html += '</div>';
  });

  html += '</div>';
  root.innerHTML = html;
  sandboxRoot.innerHTML = '';
}

/* ---- Card interactions ---- */

function toggleCard(i) {
  const elem = document.getElementById('card-' + i);
  if (elem) {
    elem.classList.toggle('open');
  }
}

function toggleConfirmBox(i) {
  const elem = document.getElementById('confirm-box-' + i);
  if (elem) {
    elem.classList.toggle('open');
  }
}

function applyFix(i) {
  const finding = lastFindings[i];
  if (!finding) return;
  const confirmElem = document.getElementById('confirm-box-' + i);
  if (confirmElem) {
    confirmElem.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px">' +
      '<span class="spin" style="font-size:14px">&#x27F3;</span>' +
      '<span style="font-size:11px">Applying fix...</span></div>';
    confirmElem.classList.add('open');
  }
  vscode.postMessage({ type: 'applyFix', finding });
}

function openDiffInEditor(i) {
  const finding = lastFindings[i];
  if (!finding) return;
  vscode.postMessage({ type: 'openDiff', finding });
}

/* ---- Sandbox consent & controls ---- */

function showConsentBox() {
  if (lastFindings.length === 0) {
    sandboxRoot.innerHTML = '<div class="state" style="color:#cca700">Run a workspace scan first to generate security findings.</div>';
    return;
  }

  sandboxRoot.innerHTML =
    '<div class="consent">' +
      '<div class="consent-title">🛡️ Attack Sandbox Simulation</div>' +
      '<p>Spins up isolated Docker containers to execute live penetration testing attacks against ' + lastFindings.length + ' detected finding(s).</p>' +
      
      '<div class="mode-selection">' +
        '<div style="font-weight:700;font-size:11px;margin-bottom:8px">Select Attack Mode:</div>' +
        '<div class="mode-options">' +
          '<div class="mode-option">' +
            '<input type="radio" id="mode-simulation" name="attack-mode" value="simulation" checked>' +
            '<label for="mode-simulation">Safe Simulation' +
              '<div style="font-size:10px;opacity:.7;margin-top:2px">Uses synthetic vulnerable app container. Safe & isolated.</div>' +
            '</label>' +
          '</div>' +
          '<div class="mode-option">' +
            '<input type="radio" id="mode-real" name="attack-mode" value="real">' +
            '<label for="mode-real">Real Code Attack' +
              '<div style="font-size:10px;opacity:.7;margin-top:2px">Tests your actual code (sanitized secrets) inside Docker.</div>' +
            '</label>' +
          '</div>' +
        '</div>' +
      '</div>' +
      
      '<div style="display:flex;gap:10px;margin-top:14px">' +
        '<button class="btn btn-danger" onclick="startSandbox()">▶ Execute Attack Simulation</button>' +
        '<button class="btn btn-secondary" onclick="dismissSandbox()">Cancel</button>' +
      '</div>' +
    '</div>';
  
  sandboxRoot.scrollIntoView({ behavior: 'smooth' });
}

function startSandbox() {
  const modeInput = document.querySelector('input[name="attack-mode"]:checked');
  const mode = modeInput ? modeInput.value : 'simulation';
  vscode.postMessage({ type: 'runSandbox', findings: lastFindings, mode });
}

function dismissSandbox() {
  sandboxRoot.innerHTML = '';
}

function renderSandboxReport(report) {
  const attacks = report.attacks || [];
  const events = report.events || [];
  const successes = attacks.filter(a => a.success).length;

  let html = '<div style="margin-top:20px;padding-top:16px;border-top:2px solid var(--vscode-panel-border)">';
  
  if (successes > 0) {
    html += '<div style="padding:12px;background:rgba(241,76,76,0.15);color:#f14c4c;border:1px solid rgba(241,76,76,0.4);border-radius:6px;font-weight:700;text-align:center">🚨 ATTACK SIMULATION COMPLETE: ' + successes + ' of ' + attacks.length + ' exploit attacks succeeded!</div>';
  } else {
    html += '<div style="padding:12px;background:rgba(35,209,139,0.15);color:#23d18b;border:1px solid rgba(35,209,139,0.4);border-radius:6px;font-weight:700;text-align:center">✓ ATTACK SIMULATION COMPLETE: No attack payload reproduced vulnerable behaviour.</div>';
  }

  // --- Visual Mock Browser Component ---
  html += '<div class="mock-browser">';
  html += '<div class="mock-browser-bar">';
  html += '<div class="mock-dots"><span class="mock-dot r"></span><span class="mock-dot y"></span><span class="mock-dot g"></span></div>';
  html += '<div class="mock-url">🔒 http://target-container:8080/vulnerable-endpoint</div>';
  html += '<div style="display:flex;gap:6px">';
  html += '<span class="status-pill green">Target: Online</span>';
  html += '<span class="status-pill red">Attacker: Exited (0)</span>';
  html += '</div>';
  html += '</div>';
  
  html += '<div class="mock-viewport">';
  html += '<div class="mock-app-header"><h2>🛡️ Isolated Sandbox Application Target</h2><p style="font-size:11px;opacity:.7">Docker Bridge Network: <code>sentinel-network-' + esc(report.sandboxId) + '</code></p></div>';
  
  if (successes > 0) {
    html += '<div class="leak-banner">';
    html += '<h4>🚨 CRITICAL DATA LEAK DETECTED</h4>';
    attacks.filter(a => a.success).forEach(a => {
      html += '<div style="margin-top:6px">';
      html += '<div style="font-weight:700;font-size:11px">' + esc(a.tool) + ' &mdash; Target: <code>' + esc(a.target) + '</code></div>';
      html += '<div class="leak-code">Payload: ' + esc(a.payload || 'Exploit query') + '<br>Output: ' + esc(a.output || a.evidence) + '</div>';
      html += '</div>';
    });
    html += '</div>';
  } else {
    html += '<div style="color:#23d18b;padding:12px;text-align:center">No unauthorized data access detected during target simulation.</div>';
  }
  
  html += '</div></div>';

  // --- Step Timeline Log ---
  html += '<div class="timeline">';
  html += '<div class="label">Docker Sandbox Execution Progress</div>';
  if (events.length > 0) {
    events.forEach(ev => {
      html += '<div class="log-entry s' + ev.step + '">';
      html += '<div class="log-title">Step ' + ev.step + ': ' + esc(ev.description) + '</div>';
      html += '</div>';
    });
  }
  html += '</div>';

  // --- Attack Details Cards ---
  html += '<div style="margin-top:14px">';
  html += '<div class="label">Detailed Attack Simulation Results</div>';
  attacks.forEach(a => {
    html += '<div class="attack-card ' + (a.success ? 'success' : 'fail') + '">';
    html += '<div class="attack-tool">' + (a.success ? '💥 ' : '🛡️ ') + esc(a.tool) + '</div>';
    html += '<div style="font-size:11px;font-family:monospace;margin-top:2px">Target: ' + esc(a.target) + '</div>';
    if (a.payload) {
      html += '<div class="attack-payload-badge">Payload: ' + esc(a.payload) + '</div>';
    }
    html += '<div class="attack-evidence">' + esc(a.evidence) + '</div>';
    html += '</div>';
  });
  html += '</div>';

  html += '</div>';
  sandboxRoot.innerHTML = html;
  sandboxRoot.scrollIntoView({ behavior: 'smooth' });
}

function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
</script>
</body>
</html>`;
}