# Contributing to GDG on Campus AJCE (2026-27)

Welcome to the **GDG 2026-27** web team! To keep `main` stable and production-ready, all contributors must follow these rules.

## Workflow Rules

1. **Rule 1 — Never commit or push directly to `main`.**
   Always **fork the repository** or **create a new branch** from `main` before making changes (for example, `feat/issue-33-community-sync` or `fix/admin-bugs`).

2. **Rule 2 — Open a Pull Request into `main`.**
   Push your branch or fork changes, open a Pull Request targeting `main`, fill out the PR template, and link the related issue (e.g., `Closes #33`).

3. **Rule 3 — Moderation Gate.**
   Every PR must pass all required checks before it can be merged:
   - Passing automated checks: **Code Quality & Type Check** (`pr-moderation.yml`) and **Architectural & Stack Guardrails** (`coderabbit.yml`).
   - All review conversations resolved (including CodeRabbit comments).
   - At least **1 approving review** from a code owner (`@AbinVarghexe` or `@KarthikSambhuR`).

## Quick Local Commands

Run these commands locally before opening or updating a PR:

```bash
# Install dependencies
pnpm install

# Run TypeScript strict type check
npx tsc --noEmit

# Run ESLint check
pnpm lint

# Start the local development server
pnpm dev
```

## Architecture Reminder

This project uses a **100% Google Ecosystem** stack (Firebase Auth, Cloud Firestore, Firebase Storage, and Google Gemini via `@google/genai`). Do not introduce third-party databases, auth providers, or non-Google LLM SDKs, and never commit secrets or API keys.
