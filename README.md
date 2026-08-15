# SentinelAI

<div align="center">

**AI-Powered Security Analysis & Attack Simulation**

[![VS Code](https://img.shields.io/badge/VS%20Code-Extension-blue)](https://marketplace.visualstudio.com/items)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org)
[![Docker](https://img.shields.io/badge/Docker-Required-blue)](https://docker.com)
[![Ollama](https://img.shields.io/badge/Ollama-Required-orange)](https://ollama.ai)

[Features](#-features) • [Architecture](#-architecture) • [Installation](#-installation) • [Usage](#-usage) • [API](#-api)

</div>

---

## 🎯 Overview

SentinelAI is a comprehensive security analysis tool that combines static analysis, AI-powered vulnerability detection, and realistic attack simulation in isolated Docker containers. It helps developers identify security vulnerabilities in their code before deployment.

### Key Capabilities

- **Multi-Scanner Static Analysis**: Semgrep, Bandit, and ESLint for comprehensive vulnerability detection
- **AI-Powered Analysis**: Uses Qwen 2.5 3B LLM for intelligent vulnerability explanation and attack generation
- **Realistic Attack Simulation**: Docker-based sandbox with dual modes (safe simulation vs. real code attack)
- **Code Sanitization**: Automatic redaction of sensitive data (API keys, secrets, passwords)
- **Visual Attack Progression**: Real-time attack simulation with mock frontend and step-by-step logs
- **Privacy-First**: User consent dialogs and code preview before sending to Docker

---

## 🏗️ Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        VS Code Extension                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  Extension   │  │   Webview    │  │   Type Definitions  │  │
│  │   (TS)        │  │   (HTML/JS)  │  │      (TS)           │  │
│  └──────┬───────┘  └──────────────┘  └──────────────────────┘  │
│         │                                                              │
│         │ HTTP/REST API                                               │
└─────────┼──────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend Server (Node.js)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Express    │  │   Scanner    │  │   Code Sanitizer     │  │
│  │   Server     │  │  Orchestrator│  │   (Sensitive Data)   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────────┘  │
│         │                  │                                        │
│         │                  │                                        │
│         ▼                  ▼                                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   LLM        │  │  Docker      │  │   Static Analysis    │  │
│  │   Analyzer    │  │  Sandbox     │  │   (Semgrep/Bandit)   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────────┘  │
└─────────┼─────────────────┼──────────────────────────────────────┘
          │                 │
          │                 │
          ▼                 ▼
┌──────────────────┐  ┌──────────────────┐
│     Ollama       │  │     Docker       │
│   (qwen2.5:3b)   │  │   Containers     │
└──────────────────┘  └──────────────────┘
```

### Component Breakdown

#### 1. VS Code Extension (`SentialAi/`)
- **extension.ts**: Main extension logic, command registration, workspace handling
- **services.ts**: API client for backend communication
- **webview.ts**: React-like HTML generation for security findings UI
- **types.ts**: TypeScript interfaces for type safety

#### 2. Backend Server (`backend/`)
- **server.js**: Express server with REST API endpoints
- **scanner/**: Static analysis orchestration
  - `scanner.js`: Main scanner orchestrator
  - `semgrep.js`: Semgrep integration
  - `bandit.js`: Bandit integration
  - `eslint.js`: ESLint integration
  - `sanitizer.js`: Code sanitization for sensitive data
- **llm/**: AI-powered analysis
  - `ollama.js`: Ollama API client
  - `prompt-builder.js`: Security prompt construction
  - `analyzer.js`: LLM response parsing and normalization
- **docker-sandbox.js**: Docker-based attack simulation

#### 3. External Services
- **Ollama**: LLM inference engine (qwen2.5:3b)
- **Docker**: Container runtime for isolated attack simulation

---

## ✨ Features

### 🔍 Comprehensive Static Analysis
- **Semgrep**: Pattern-based vulnerability detection
- **Bandit**: Python security linter
- **ESLint**: JavaScript/TypeScript security rules
- **Deduplication**: Automatic removal of duplicate findings

### 🤖 AI-Powered Security Analysis
- **Intelligent Explanation**: LLM provides root cause analysis
- **Attack Stories**: Step-by-step exploitation scenarios
- **Targeted Payloads**: Exploit strings specific to your code
- **Proof-of-Concept Scripts**: Ready-to-use attack scripts (curl/fetch/python)
- **Secure Remediation**: AI-generated fixed code with explanations

### 🐳 Dual-Mode Attack Simulation

#### Safe Simulation Mode (Default)
- Uses synthetic vulnerable applications
- Your code never leaves your machine
- Demonstrates attack patterns without code exposure

#### Real Code Attack Mode
- Uses your actual code (sanitized)
- More accurate vulnerability testing
- Automatic redaction of sensitive data
- User consent with code preview

### 🔒 Privacy & Security
- **Code Sanitization**: Automatic removal of:
  - API keys and secrets
  - Database credentials
  - JWT tokens
  - AWS/GitHub keys
- **User Consent**: Clear approval before sending code to Docker
- **Isolated Environment**: Docker containers with:
  - Read-only filesystem
  - Dropped capabilities
  - Memory/CPU limits
  - Internal network only

### 📊 Visual Attack Progression
- **Mock Frontend**: Simulated vulnerable application view
- **Attack Timeline**: Step-by-step attack execution logs
- **Data Leak Detection**: Red flags for exposed sensitive data
- **Real-time Updates**: Live progress during simulation

---

## 📦 Installation

### Prerequisites

- **Node.js** 18 or higher
- **Ollama** with qwen2.5:3b model
- **Docker Desktop** (for sandbox features)
- **VS Code** with TypeScript support

### Step 1: Install Ollama and Model

```bash
# Install Ollama (if not already installed)
# Visit: https://ollama.ai

# Start Ollama server
ollama serve

# Pull the model
ollama pull qwen2.5:3b
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Install Extension Dependencies

```bash
cd SentialAi
npm install
```

### Step 4: Compile Extension

```bash
npm run compile
```

---

## 🚀 Usage

### Starting the Backend

```bash
# Terminal 1: Start Ollama
ollama serve

# Terminal 2: Start Backend Server
cd backend
node server.js
```

The backend will start on `http://localhost:3000`

### Launching the Extension

1. Open the `SentialAi` folder in VS Code
2. Press `F5` to launch the Extension Development Host
3. In the new VS Code window, open your project folder
4. Click "Yes, scan now" when prompted

### Running Security Scan

The extension will automatically:
1. Collect all supported files from your workspace
2. Run static analysis (Semgrep, Bandit, ESLint)
3. Send findings to LLM for analysis
4. Display results in the webview panel

### Running Attack Simulation

1. Click the shield icon (🛡) in the status bar
2. Choose attack mode:
   - **Safe Simulation**: Uses synthetic app (recommended)
   - **Real Code Attack**: Uses your sanitized code
3. Review code preview (if real code mode)
4. Click "Run Attack Demo"
5. Watch attack progression in real-time

---

## 🔧 Configuration

### Model Selection

Edit `backend/llm/ollama.js` to change the LLM model:

```javascript
const MODEL = 'qwen2.5:3b'; // Change to your preferred model
```

### Supported Models

- **qwen2.5:3b** (Default): 2-3GB VRAM, fast, good for code analysis
- **phi3:mini**: 2-3GB VRAM, excellent performance
- **qwen:7b**: 4-5GB VRAM, more capable but heavier

### Scanner Configuration

Edit scanner files to adjust rules and settings:

- `backend/scanner/semgrep.js`: Semgrep rules and configuration
- `backend/scanner/bandit.js`: Bandit configuration
- `backend/scanner/eslint.js`: ESLint security rules

---

## 📡 API Documentation

### Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "model": "qwen2.5:3b",
  "ollama": "connected"
}
```

### Analyze Project

```http
POST /analyze-project
Content-Type: application/json

{
  "files": [
    {
      "path": "src/app.js",
      "code": "const code = '...';"
    }
  ]
}
```

**Response:**
```json
{
  "findings": [
    {
      "id": "finding-1",
      "type": "SQL Injection",
      "severity": "High",
      "file": "src/app.js",
      "line": "15",
      "explanation": "User input is directly concatenated into SQL query...",
      "attackStory": [
        "Step 1: Attacker identifies vulnerable endpoint...",
        "Step 2: Attacker crafts malicious payload...",
        "Step 3: Attacker executes SQL injection..."
      ],
      "attackType": "sqli",
      "attackPayloads": [
        "' OR '1'='1' --",
        "'; DROP TABLE users; --"
      ],
      "attackScript": "curl -X GET 'http://target/search?q=%27%20OR%20%271%27%3D%271'",
      "vulnerableCode": "const query = 'SELECT * FROM users WHERE id = ' + req.query.id;",
      "fixedCode": "const query = 'SELECT * FROM users WHERE id = $1';"
    }
  ],
  "filesScanned": 26,
  "model": "qwen2.5:3b"
}
```

### Run Sandbox

```http
POST /sandbox/run
Content-Type: application/json

{
  "findings": [...],
  "mode": "simulation" // or "real"
}
```

**Response:**
```json
{
  "sandboxId": "sandbox-abc123",
  "startedAt": "2024-08-15T12:00:00Z",
  "finishedAt": "2024-08-15T12:00:30Z",
  "target": "Generated isolated local demonstration application",
  "attacks": [
    {
      "tool": "curl",
      "target": "http://target:3000/search",
      "payload": "' OR '1'='1' --",
      "output": " leaked data...",
      "evidence": "SELECT * FROM users WHERE id = '' OR '1'='1' --'",
      "success": true
    }
  ],
  "events": [
    {
      "step": 1,
      "description": "Sandbox started - Mode: Safe Simulation",
      "timestamp": "2024-08-15T12:00:00Z"
    },
    {
      "step": 2,
      "description": "Isolated network created for sandbox containers",
      "timestamp": "2024-08-15T12:00:05Z"
    }
  ],
  "summary": "2 of 3 attack simulations (LLM-targeted) reproduced vulnerable behaviour."
}
```

---

## 🛡️ Security Considerations

### Data Privacy

- **Code Sanitization**: Sensitive data is automatically redacted before sending to Docker
- **User Consent**: You must explicitly approve sending code to Docker
- **Code Preview**: See exactly what code will be sent before approval
- **Local Processing**: Static analysis and LLM inference run locally

### Container Isolation

Docker containers use strict security measures:
- **Read-only root filesystem**
- **Dropped capabilities** (no privileged operations)
- **Memory limits** (256MB per container)
- **CPU limits** (0.5 cores per container)
- **PIDs limit** (64 processes)
- **Internal network only** (no internet access)
- **Tmpfs for /tmp** (no persistence)

### Recommendations

- Use **Safe Simulation mode** for initial testing
- Review code preview before using **Real Code Attack mode**
- Keep Docker Desktop updated
- Regularly update Ollama models
- Review findings before deployment

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Setup

```bash
# Backend
cd backend
npm install
node server.js

# Extension
cd SentialAi
npm install
npm run compile
# Press F5 in VS Code to debug
```

### Code Style

- Follow existing code patterns
- Use TypeScript for extension code
- Add comments for complex logic
- Update documentation for new features

---

## 📝 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- **Ollama** for the LLM inference engine
- **Semgrep** for pattern-based vulnerability detection
- **Bandit** for Python security analysis
- **ESLint** for JavaScript/TypeScript linting
- **Docker** for containerization

---

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Check existing documentation
- Review the API documentation above

---

<div align="center">

**Built with ❤️ for secure development**

</div>
