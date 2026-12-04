# 🐕 LogHound: AI-Powered Log Diagnostics Engine

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python&logoColor=white)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-Apache--2.0-green)](./LICENSE)
[![CI](https://github.com/GrantonM/loghound/actions/workflows/ci.yml/badge.svg)](https://github.com/GrantonM/loghound/actions/workflows/ci.yml)

LogHound is an AI-powered log diagnostics engine for developers, SREs, and DevOps engineers. Paste raw application, database, container, or server logs (optionally alongside your local codebase files), and LogHound automatically scrubs secrets, pinpoints the exact file and line of failure, builds a chronological incident timeline, and generates evidence-backed remediation steps.

---

## ✨ Key Capabilities

- **Universal AI & Local LLM Support:** Works with **any** API key (OpenRouter, OpenAI, Google Gemini, Anthropic, Groq, DeepSeek, Mistral, Together AI, xAI) with automatic key-prefix detection & live endpoint verification — **plus zero-key local models** via **Ollama**, **LM Studio**, or any custom OpenAI-compatible server.
- **Instant File & Callstack Localization:** Pinpoints the exact file path, line number, function, and runtime context of failures.
- **Client-Side Secret & PII Sanitization:** Automatically redacts emails, IP addresses, database passwords, Bearer tokens, and API keys before logs leave your browser.
- **Connected Codebase Context:** Drag-and-drop source files or folders so diagnostics reference your actual codebase for line-level fixes.
- **Offline Demo & Heuristic Mode:** Inspect sample incidents or parse stack traces locally even without an API key.
- **One-Click Markdown Export & Local History:** Export structured incident reports for tickets or post-mortems.

---

## 🏗️ Architecture

```text
       Raw Server Logs + Optional Codebase Files
                          ↓
              Client-Side Log Sanitizer
       (Redacts emails, IPs, tokens & DB passwords)
                          ↓
            Universal Provider / Local LLM Router
  (Auto-verifies keys & routes to Cloud APIs or Ollama/LM Studio)
                          ↓
         Multi-Agent SRE Diagnostics Engine
    (Triage → Factual Audit → Root Cause & Remediations)
                          ↓
     Interactive Dashboard + Timeline + Markdown Export
```

- **Web App (`server.ts` + `src/`):** Express API (`POST /api/analyze`, `POST /api/verify-provider`, `GET /api/config`) + React 19 / Vite / Tailwind dashboard.
- **Python Dashboard (`app.py` + `analyzer.py`):** Standalone Streamlit interface supporting cloud OpenAI-compatible keys and local LLM endpoints.

---

## 🚀 Quickstart

### Option 1: Full-Stack Web App (Recommended — React + Express)

#### 1. Install Dependencies
```bash
npm install
```

#### 2. Configure Environment (Optional)
You can paste any API key or select a local model directly in the UI **Settings**, or pre-configure `.env`:
```bash
cp .env.example .env
```

#### 3. Start the Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

#### Production Build
```bash
npm run build
npm start
```

---

### Option 2: Running with Local Models (Ollama / LM Studio — Free & Private)

1. Start your local model server (e.g. Ollama):
   ```bash
   ollama serve
   ollama pull llama3.2
   ```
2. In LogHound **Settings**, select **Local — Ollama (No Key Needed)** (or **LM Studio** / **Custom OpenAI-Compatible Endpoint**).
3. Click **Verify** to auto-discover your installed local models and start analyzing logs completely offline.

---

### Option 3: Python Streamlit Dashboard

```bash
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```
Open **`http://localhost:8501`** in your browser.

---

## 🧪 Testing & Verification

```bash
# TypeScript type-check, unit tests, and production build
npm run lint
npm test
npm run build

# Python syntax & unit tests
python -m py_compile app.py analyzer.py prompts.py utils.py
python -m unittest discover -s tests
```

---

## 📄 License

Licensed under the Apache-2.0 License. See [LICENSE](./LICENSE) for details.
