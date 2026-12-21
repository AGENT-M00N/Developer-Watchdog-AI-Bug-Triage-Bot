# DevHelper

[![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Discord.js v14](https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org/)
[![SQLite Built-in](https://img.shields.io/badge/Database-node%3Asqlite%20(FTS5)-003B57?logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](LICENSE)

An autonomous, self-hosted **Discord developer watchdog**, **AI bug-triage assistant**, and **GitHub-synced support bot** built on **Node.js v24+** and **Discord.js v14**.

Runs as a single zero-infrastructure Node.js file using Node 24's built-in `node:sqlite` (WAL mode + FTS5 full-text search) and `node:crypto` (AES-256-GCM encryption) — no external database server, no Docker stack, and no native C++ build tools required. Battle-tested in production managing 160+ tracked forum threads.

📖 **Docs & Website:** [https://agent-m00n.github.io/Developer-Watchdog-AI-Bug-Triage-Bot/]((https://agent-m00n.github.io/Developer-Watchdog-AI-Bug-Triage-Bot/))

---

## Key Features

* **Code-Verified Bug & Suggestion Analysis:** `/bugsummary`, `/suggestionsummary`, `/verifybug`, and `/codeaudit` cross-check Discord forum threads, screenshots/PDFs, locally cached line-numbered repo files, and optional DeepWiki MCP to pinpoint root causes and draft starter fixes.
* **Secret & Token Leak Auto-Scanner (`v12.23.0`):** Automatically detects and deletes leaked Discord tokens, GitHub PATs, OpenAI/Gemini/Groq/NVIDIA/AWS keys, and PEM private keys posted in channels, DMs the user rotation instructions, and logs the incident to staff — toggleable via `/config dev-tools`.
* **GitHub `#L` Permalink Code Previews (`v12.23.0`):** Auto-expands pasted GitHub file links with `#L14-L32` line ranges into syntax-highlighted code snippets with a one-tap **Dismiss** button.
* **One-Command Release Changelog Drafter (`v12.23.0`):** `/changelog` collects commits since the latest GitHub release (or last N days), groups them into Breaking Changes, Features, Bug Fixes, and Improvements, and provides **Edit** and **Publish** buttons.
* **Multi-Provider AI Failover & Quota Guardrails:** Chains 7 providers (Gemini, Groq, Mistral, NVIDIA NIM, OpenRouter, SambaNova, Cerebras, plus custom OpenAI-compatible endpoints) with tiered fast/heavy routing, circuit breakers, and a configurable daily quota reserve (`/quota`).
* **Autonomous Forum Triage & Duplicate Detection:** Zero-AI stack-trace crash fingerprinting, two-stage semantic duplicate detection across both Discord threads and open GitHub issues, regression alerts against previously `FIXED` threads, smart tagging with confirmation buttons, and legacy thread protection.
* **Rate-Limit-Friendly GitHub & CI Watchdog:** ETag-cached polling (`0` quota on `304 Not Modified`) for commits, releases, open/closed issues, and GitHub Actions CI failures — with two-way issue mirroring (`/issues link`, `/createissue`) and automatic `FIXED` syncing.
* **Community Support Automation:** Sticky `Me too` / `Notify when fixed` / `Notify Devs` poll bars, anti-flood AI Auto-FAQ (`/faq`), auto-pinned `/quickfix` cards, one-tap `/report` chat-to-forum bundling, thread merging (`/merge`), and hot-reloadable `skills.md` playbooks (`/skills`).
* **Owner-Locked `/selfedit`:** Draft, syntax-validate (`vm.Script`), preview `.diff`, push to GitHub (auto-deploy), and roll back bot code directly from Discord — strictly locked to `BOT_OWNER_ID` with hardcoded security guards and global secret redaction.

---

## Requirements

* **Node.js v24.0+** (required for built-in `node:sqlite` and `process.loadEnvFile`)
  * *Host tip (Wispbyte / Pterodactyl / Railway):* Select a **Node 24** image/runtime in your hosting startup settings, or run `nvm use 24` on a VPS.
* A Discord Bot application with **Message Content Intent** enabled (and **Manage Messages** / **Manage Threads** permissions for auto-delete & forum tagging)
* At least one AI API key (Gemini, Groq, NVIDIA NIM, OpenRouter, Mistral, SambaNova, or Cerebras)

---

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

---

## Core Slash Commands

| Command | Description |
| :--- | :--- |
| `/bugsummary` | Full code-verified bug triage with local repo files + fix snippet |
| `/suggestionsummary` | Feature implementation plan, target files, and starter code |
| `/verifybug` | Check if a reported bug is `FIXED_IN_CODE`, `FIXED_UNRELEASED`, or `STILL_PRESENT` |
| `/changelog` | Draft, edit, and publish a grouped release changelog from GitHub commits |
| `/syncrepos` | Sync local code cache, commits, issues, releases, and forum memory |
| `/issues` & `/createissue` | Search/link open GitHub issues or create a new GitHub issue from a thread |
| `/config` | Live-manage encrypted API keys, models, repos, tags, and `/config dev-tools` |
| `/quota` | Live API rate-limit headroom, daily usage, and cooldown status |
| `/faq` & `/quickfix` | Manage Auto-FAQ responses and auto-pinned Quick-Fix cards |
| `/skills` | View, edit, and roll back the hot-reloadable `skills.md` AI playbook |
| `/selfedit` | Owner-only AI code patching, diff preview, GitHub push, and rollback |
| `/help` | Interactive command directory |

---

## Security Notes

* Never commit `.env`, `bot-memory.db`, or `.bot-secret.salt`.
* Discord-managed API keys are encrypted at rest with **AES-256-GCM** using `BOT_SECRET_KEY`.
* `/selfedit` is strictly locked to `BOT_OWNER_ID` + Administrator permission, defaults to ephemeral previews, and blocks edits to owner locks, secret decryption, key masking, redaction, and `process.env`.

---

## License

GNU AGPLv3 (`AGPL-3.0-or-later`) — see [LICENSE](LICENSE).  
Built by **AGENT-M00N** (Discord: `agent_moon`).
