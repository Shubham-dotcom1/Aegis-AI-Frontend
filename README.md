# Aegis AI — Frontend Operating System

React + Vite web application for the **Aegis AI Finance, Accounting, Document Intelligence & CRM Platform**.

---

## Tech Stack

- **Framework**: React 19 + Vite 8 (`react-router-dom` v7)
- **Styling & UI**: Tailwind CSS v4, Framer Motion, Lucide React, Lenis, React Hot Toast
- **Linting**: Oxlint (`npm run lint`)
- **Auth & Isolation**: Normal-user email/password & OAuth (`Google`, `GitHub`, `Microsoft`) via `/auth`, plus role-guarded routes in [ProtectedRoute.jsx](src/components/ProtectedRoute.jsx) and lazy-loaded admin operations in `src/ops/`.

---

## Key Modules & Capabilities

- **Dashboard & App Launcher**: Modular Odoo-style suite (`Accounting`, `CRM`, `Contacts`, `Documents`, `Projects`, `Calendar`, `Discuss`, `AI Studio`, and Admin-gated `Audit` / `Settings`).
- **Invoices & Financial Ledger ([InvoicesLedger.jsx](src/pages/InvoicesLedger.jsx))**:
  - Multi-filter ledger, inline KPI summaries, PDF/image attachment preview, and AI invoice extraction (`POST /api/v1/invoices/upload`).
- **Document Vault ([Documents.jsx](src/pages/Documents.jsx))**:
  - Computes client-side Web Crypto SHA-256 (`src/utils/fileHash.js`) -> `POST /api/v1/documents/check-hash` before upload to skip duplicate files cleanly.
- **AI Command Center & Workflows**: Conversational financial workspace copilot and automated collection workflows (`src/pages/AICommandCenter.jsx`, `src/pages/AIWorkflows.jsx`).

---

## Setup & Scripts

### 1. Configure Environment
Copy `.env.example` to `.env`:
```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```
*(Never commit `.env` or secret tokens to Git.)*

### 2. Install & Run
```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Lint & Production Build
```bash
npm run lint
npm run build
```
