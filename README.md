# DevHelper

An autonomous Discord developer watchdog, AI bug-triage assistant, and GitHub-synced support bot built on **Node.js v24+** and **Discord.js v14**.

Uses Node 24's built-in `node:sqlite` (with FTS5 full-text search) and `node:crypto` (AES-256-GCM key encryption) — no external database server or native C++ build tools required.

## Key Features

* **Code-Verified Bug & Suggestion Analysis:** `/bugsummary`, `/suggestionsummary`, and `/verifybug` cross-check Discord forum threads, screenshots/PDFs, local line-numbered repo caches, and DeepWiki MCP to pinpoint root causes and draft starter fixes.
* **Multi-Provider AI Failover & Quota Guardrails:** Supports Gemini (`gemini-4-hydrogen`, Flash), Groq, NVIDIA NIM, OpenRouter, Mistral, SambaNova, and Cerebras with automatic circuit breakers, per-minute/daily throttling, and `/quota` dashboards.
* **Autonomous Forum Triage:** Semantic duplicate detection (across Discord threads & open GitHub issues), zero-AI crash stack-trace fingerprinting, smart forum tagging with staff confirmation buttons, legacy thread protection, and auto-pinned Quick-Fix cards.
* **GitHub Watchdog:** ETag-cached polling (0 quota on `304`) for commits, releases, open/closed issues, and GitHub Actions CI failures — with live issue comment mirroring and automatic `FIXED` tag syncing.
* **Interactive Support Tools:** Sticky `Me too` / `Notify when fixed` / `Notify Devs` poll bars, anti-flood AI Auto-FAQ (`/faq`), chat-to-forum bug bundling, thread merging, and hot-reloadable `skills.md` playbooks (`/skills`).
* **Owner-Locked `/selfedit`:** Draft, syntax-check (`vm.Script`), inspect `.diff` previews, push to GitHub (auto-deploy), and roll back bot code directly from Discord — locked to `BOT_OWNER_ID` with hardcoded security guards and global secret redaction.

## Requirements

* **Node.js v24.0+** (required for built-in `node:sqlite` and `process.loadEnvFile`)
* A Discord Bot application with **Message Content Intent** enabled
* At least one AI API key (Gemini, Groq, NVIDIA, OpenRouter, etc.)

## Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AGENT-M00N/devhelper-bot.git
   cd devhelper-bot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Fill in `DISCORD_TOKEN`, `BOT_SECRET_KEY`, `GITHUB_REPOS`, and at least one AI provider key.

4. **Start the bot:**
   ```bash
   node index.js
   ```

## Core Slash Commands

| Command | Description |
| :--- | :--- |
| `/bugsummary` | Full bug triage with local repo code + fix snippet |
| `/suggestionsummary` | Feature dev plan, target files, and starter code |
| `/verifybug` | Check if a reported bug is still present or fixed in `main` |
| `/syncrepos` | Sync local code cache, commits, issues, releases, and forum memory |
| `/config` | Live-manage encrypted API keys, models, repos, and automation toggles |
| `/quota` | Live API rate-limit headroom and cooldown status |
| `/faq` & `/quickfix` | Manage Auto-FAQ responses and auto-pinned Quick-Fix cards |
| `/skills` | View, edit, and roll back the `skills.md` AI playbook |
| `/selfedit` | Owner-only AI code patching, diff preview, GitHub push, and rollback |
| `/help` | Interactive command directory |

## Security Notes

* Never commit `.env`, `bot-memory.db`, or `.bot-secret.salt`.
* Discord-managed API keys are encrypted at rest with **AES-256-GCM** using `BOT_SECRET_KEY`.
* `/selfedit` is strictly locked to `BOT_OWNER_ID` + Administrator permission, defaults to ephemeral previews, and programmatically blocks edits to owner locks, secret decryption, key masking, redaction, and `process.env`.

## License

GNU AGPLv3 (`AGPL-3.0-or-later`) — see [LICENSE](LICENSE).  
Built by **AGENT-M00N** (Discord: `agent_moon`).
