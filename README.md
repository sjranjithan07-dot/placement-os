# Placement OS

Evidence-aware, adaptive placement preparation & institutional analytics operating system.

## 🛠️ System Prerequisites

- **Python**: `3.11+` (Strictly verified on Python 3.11 & 3.12)
- **Node.js**: `20+` or `22+` (npm 10+)
- **Container Isolation**: Docker (required for isolated code sandbox execution)

## 🚀 Run Locally

1. **Install Dependencies**:
   ```bash
   npm install
   python -m pip install -r backend/requirements.txt
   ```
2. **Start Backend Server**:
   ```bash
   npm run server:local
   # FastAPI running at http://127.0.0.1:8000 | Interactive OpenAPI docs: http://127.0.0.1:8000/docs
   ```
3. **Start Frontend Client**:
   ```bash
   npm run dev:local
   # Vite running at http://127.0.0.1:5173
   ```

## 🔐 Phase 1 Security Architecture

PlacementOS enforces strict zero-trust institutional security policies:

1. **Proper Admin Authentication & RBAC**:
   - Only accounts whose verified email matches `ADMIN_EMAILS` (in `backend/.env`) or designated in `admin_roles` are granted administrative authorization.
   - All admin endpoints (`/api/admin/*`) strictly block non-admin tokens with **HTTP 403 Forbidden**.
   - Zero hardcoded static bypass tokens: every request requires cryptographically signed JWT bearer tokens (`decode_token`).
2. **Institutional Admin Audit Trail**:
   - Every administrative modification (student suspensions/reactivations, question curation, company blueprint changes, role assignments, system settings updates) automatically creates durable records in `audit_logs` tracking `admin_id`, `admin_email`, `action`, `resource_id`, and `timestamp`.
3. **Docker-Only Fail-Closed Coding Sandbox**:
   - All untrusted candidate code execution is isolated inside ephemeral containers (`--network none`, `--memory 128m`, `--cpus 0.5`, `--pids-limit 64`, `--read-only`, `--tmpfs /tmp`, execution timeouts).
   - If Docker is unavailable, the runner **fails closed** (`SANDBOX_UNAVAILABLE`), preventing any untrusted code execution on the host machine.
4. **Backend Secret Isolation**:
   - `GROQ_API_KEY`, `GEMINI_API_KEY`, and `APP_SECRET` remain strictly isolated in backend memory and environment variables. Frontend responses mask keys (`gsk_••••••••fj1C`).

## 🧪 Automated Testing & CI

Run the complete automated quality and security test suite locally:

```bash
# Frontend Type Checking & Compilation
npx tsc -b

# Frontend Code Quality & Linting
npm run lint

# Frontend Production Build
npm run build

# Backend Unit, RBAC & Phase 1 Security Tests
python -m unittest discover backend/tests
```

Every push and pull request to `main` triggers GitHub Actions CI (`.github/workflows/ci.yml`) to automatically execute all frontend typechecks, linter passes, bundle builds, and backend security regression tests across Python 3.11 and 3.12.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
