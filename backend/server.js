'use strict';

const express = require('express');
const cors = require('cors');
const axios = require('axios');

const {
    checkDocker,
    runSandbox,
    stopSandbox,
} = require('./docker-sandbox');

const {
    runStaticAnalysis,
} = require('./docker-scanner');

const {
    analyzeFindings,
} = require('./llm/analyzer');

const { MODEL } = require('./llm/ollama');

const {
    sanitizeFindings,
} = require('./scanner/sanitizer');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const PORT = 3000;

const OLLAMA_TAGS_URL =
    'http://localhost:11434/api/tags';


function getErrorMessage(error) {
    if (
        error.response &&
        error.response.data
    ) {
        return (
            error.response.data.detail ||
            error.response.data.error ||
            error.message
        );
    }

    return error.message || String(error);
}



app.get(
    '/health',
    async (_req, res) => {
        try {
            await axios.get(
                OLLAMA_TAGS_URL,
                { timeout: 5000 }
            );

            res.json({
                status: 'ok',
                model: MODEL,
                ollama: 'connected',
            });
        } catch (error) {
            res.status(503).json({
                status: 'error',
                model: MODEL,
                ollama: 'disconnected',
            });
        }
    }
);



app.post(
    '/analyze-project',
    async (req, res) => {
        console.log(
            '[server] Starting security scan...'
        );

        try {
            let staticFindings = [];

            // Accept either an array of files or a projectPath.
            if (Array.isArray(req.body.files)) {
                staticFindings = await runStaticAnalysis(
                    req.body.files
                );
            } else {
                staticFindings = await runStaticAnalysis(
                    req.body.projectPath || '.'
                );
            }

            console.log(
                `[server] Static findings: ${staticFindings.length}`
            );

            // Run LLM analysis through the centralized analyzer.
            // Pass source files so AI audit runs even if SAST found 0 issues.
            const findings = await analyzeFindings(staticFindings, req.body.files);

            res.json({
                findings,
                staticFindings,
                filesScanned: Array.isArray(req.body.files)
                    ? req.body.files.length
                    : 0,
                model: MODEL,
            });
        } catch (error) {
            console.error(
                '[server] Error:',
                getErrorMessage(error)
            );

            res.status(500).json({
                error: 'Analysis failed',
                detail: getErrorMessage(error),
            });
        }
    }
);



app.post(
    '/sandbox/run',
    async (req, res) => {
        const findings = req.body.findings || [];
        const mode = req.body.mode || 'simulation';

        if (findings.length === 0) {
            return res.status(400).json({
                error: 'No findings provided',
            });
        }

        try {
            let findingsToUse = findings;
            let sanitizationReport = null;

            // If real code mode, sanitize findings before sending to sandbox
            if (mode === 'real') {
                const { sanitizedFindings, sanitizationReport: report } =
                    sanitizeFindings(findings);
                findingsToUse = sanitizedFindings;
                sanitizationReport = report;
                console.log('[server] Sanitized findings for real code mode:', report);
            }

            const report = await runSandbox(findingsToUse, { mode });

            // Include sanitization report in response if applicable
            if (sanitizationReport) {
                report.sanitizationReport = sanitizationReport;
            }

            res.json(report);
        } catch (error) {
            res.status(500).json({
                error: getErrorMessage(error),
            });
        }
    }
);



app.post(
    '/sandbox/stop',
    async (_req, res) => {
        try {
            const result = await stopSandbox();
            res.json(result);
        } catch (error) {
            res.status(500).json({
                error: getErrorMessage(error),
            });
        }
    }
);



app.get(
    '/sandbox/check',
    async (_req, res) => {
        try {
            const result = await checkDocker();
            res.json(result);
        } catch (error) {
            res.status(503).json({
                error: getErrorMessage(error),
            });
        }
    }
);



app.listen(PORT, () => {
    console.log(
        `[server] Running on http://localhost:${PORT}`
    );

    console.log(
        `[server] Model: ${MODEL}`
    );

    console.log(
        '[server] Ollama must be running: ollama serve'
    );
});