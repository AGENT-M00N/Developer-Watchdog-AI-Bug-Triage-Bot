<p align="center">
  <img src="assets/devhelper-icon.png" alt="DevHelper Icon" width="110" />
</p>

# DevHelper (`v12.25.0`)

[![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Discord.js v14](https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org/)
[![SQLite Built-in](https://img.shields.io/badge/SQLite-node%3Asqlite%20(WAL%20%2B%20FTS5)-003B57?logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](LICENSE)

An autonomous, self-hosted Discord developer watchdog, AI bug-triage assistant, and **two-way GitHub-synced** support bot built on **Node.js v24+** and **Discord.js v14**.

Runs as a single zero-infrastructure Node.js file using Node 24's built-in `node:sqlite` (WAL mode + FTS5 full-text search) and `node:crypto` (AES-256-GCM encryption) — **no external database server, no Docker stack, and no native C++ build tools required**. Battle-tested in production managing 160+ tracked forum threads.

📖 **Docs & Website:** https://agent-m00n.github.io/Developer-Watchdog-AI-Bug-Triage-Bot/

---

## Screenshots & Preview

> **Privacy Note:** The preview images below are **illustrative AI-generated mockups** created using placeholder server/repository names (`OpenCloud Dev` / `acme/cloud-cli`) to avoid revealing private community or repository information. Real-world Discord embeds, layouts, and bot outputs in live servers can vary.

### 1. Code-Verified Bug Triage (`/bugsummary` & `/verifybug`)
Cross-checks forum bug reports, stack traces, and screenshots against locally synced source files to verify whether a bug is `STILL_PRESENT`, `FIXED_IN_CODE`, or `FIXED_UNRELEASED`, suggest a starter fix, and attach interactive `Me too` / `Notify when fixed` / `Create GitHub Issue` controls.

![Code-Verified Bug Triage Mockup](assets/screenshot-1-bug-triage.png)
*Illustrative AI-generated preview for privacy — actual bot output in real servers may vary.*

### 2. Two-Way GitHub Sync, CI Watchdog & `#L` Code Previews
Mirrors Discord forum threads and GitHub issues bidirectionally (with ETag-cached `304` zero-quota polling), posts CI build alerts, and automatically expands pasted GitHub `#L14-L32` permalinks into syntax-highlighted code snippets.

![Two-Way GitHub Sync and Code Preview Mockup](assets/screenshot-2-github-sync.png)
*Illustrative AI-generated preview for privacy — actual bot output in real servers may vary.*

### 3. Secret Leak Auto-Scanner & 7-Provider `/quota` Health
Automatically detects and deletes exposed Discord, GitHub, AI, AWS, and PEM credentials with DM key-rotation alerts, while `/quota` tracks real-time usage across the 7-provider AI failover chain and encrypted key vault.

![Secret Leak Auto-Scanner and Quota Dashboard Mockup](assets/screenshot-3-security-quota.png)
*Illustrative AI-generated preview for privacy — actual bot output in real servers may vary.*

---

## Key Features

* **Full Two-Way Discord ↔ GitHub Sync (`v12.25.0`):**
  * **GitHub → Discord:** ETag-cached polling (`0` quota on `304 Not Modified`) mirrors new GitHub comments, label updates, reopens, and issue closures directly into linked Discord threads — auto-tagging threads `FIXED`/`IMPLEMENTED` and notifying subscribed watchers.
  * **Discord → GitHub (Opt-In & Staff-Safe):** Right-click any message → **Apps → `Push to GitHub Issue`** to forward it as a formatted GitHub comment (or enable `discord_to_github_comments` to auto-push Staff/OP replies with echo-loop prevention), and sync thread `FIXED`/`WON'T FIX`/reopen tag changes back to GitHub via 1-tap staff confirmation or `discord_to_github_status`.
* **Auto-Draft GitHub Issues on Impact Milestones (`v12.24.0`):** Automatically posts a privacy-sanitized, 1-tap **Confirm New GitHub Issue** preview card to your Dev Alert channel when an unlinked bug reaches `3+` `Me too` votes or `2+` merged duplicates (`auto_draft_github_issue`), plus a 1-tap **`Draft GitHub Issue`** button directly on Dev Alert embeds.
* **Code-Verified Bug & Suggestion Analysis:** `/bugsummary`, `/suggestionsummary`, `/verifybug`, and `/codeaudit` cross-check Discord forum threads, screenshots/PDFs, locally cached 1-based line-numbered repo files, and optional DeepWiki MCP to pinpoint root causes and draft starter fixes.
* **Hybrid FTS5 + Two-Stage Duplicate & Regression Detection (`v12.24.0`):** Combines zero-AI stack-trace crash fingerprinting with local SQLite FTS5 retrieval + recent open catalogs and side-by-side full-body AI verification across both Discord threads and open GitHub issues, plus regression alerts against previously `FIXED` threads.
* **Context-Aware `#general` Auto-FAQ & Double-Verified Bug Offer (`v12.23.2`):** Reads surrounding chat context, pre-filters casual bug chatter, and runs a Stage-2 AI open-issue check before offering a 1-tap **Turn into Bug Report** button (with 2.5-minute auto-cleanup and cooldown backoff).
* **Secret & Token Leak Auto-Scanner:** Automatically detects and deletes leaked Discord tokens, GitHub PATs, OpenAI/Gemini/Groq/NVIDIA/AWS keys, and PEM private keys posted in channels, DMs the user rotation instructions, and logs the incident to staff — toggleable via `/config dev-tools`.
* **GitHub `#L` Permalink Code Previews:** Auto-expands pasted GitHub file links with `#L14-L32` line ranges into syntax-highlighted code snippets with a one-tap Dismiss button.
* **One-Command Release Changelog Drafter:** `/changelog` collects commits since the latest GitHub release (or last N days), groups them into Breaking Changes, Features, Bug Fixes, and Improvements, and provides Edit and Publish buttons.
* **Multi-Provider AI Failover & Quota Guardrails:** Chains 7 built-in providers (Gemini, Groq, Mistral, NVIDIA NIM, OpenRouter, SambaNova, Cerebras, plus custom OpenAI-compatible endpoints) with tiered fast/heavy routing, circuit breakers, and a configurable daily quota reserve (`/quota`).
* **Community Support Automation:** Sticky `Me too` / `Notify when fixed` / `Notify Devs` poll bars, anti-flood AI Auto-FAQ (`/faq`), auto-pinned `/quickfix` cards, one-tap `/report` chat-to-forum bundling, thread merging (`/merge`), and hot-reloadable `skills.md` playbooks (`/skills`).
* **Owner-Locked `/selfedit`:** Draft, syntax-validate (`vm.Script`), preview `.diff`, push to GitHub (auto-deploy), and roll back bot code directly from Discord — strictly locked to `BOT_OWNER_ID` with hardcoded security guards and global secret redaction.

---

## Requirements

* **Node.js v24.0+** (required for built-in `node:sqlite` and `process.loadEnvFile`)
  > **Host tip (Wispbyte / Pterodactyl / Railway):** Select a Node 24 image/runtime in your hosting startup settings, or run `nvm use 24` on a VPS.
* A Discord Bot application with **Message Content Intent** enabled (and `Manage Messages` / `Manage Threads` permissions for auto-delete, pinning & forum tagging)
* At least one AI API key (Gemini, Groq, NVIDIA NIM, OpenRouter, Mistral, SambaNova, or Cerebras)
* Optional: A GitHub Fine-Grained Personal Access Token (`Issues: Read & Write` + `Contents: Read`) for creating issues, syncing replies/status back to GitHub, and higher API limits

---

## Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AGENT-M00N/Developer-Watchdog-AI-Bug-Triage-Bot.git
   cd Developer-Watchdog-AI-Bug-Triage-Bot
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

## Core Slash Commands & Context Menus

| Command / Action | Description |
| :--- | :--- |
| `/bugsummary` | Full code-verified bug triage with local repo files + fix snippet |
| `/suggestionsummary` | Feature implementation plan, target files, and starter code |
| `/verifybug` | Check if a reported bug is `FIXED_IN_CODE`, `FIXED_UNRELEASED`, or `STILL_PRESENT` |
| `/changelog` | Draft, edit, and publish a grouped release changelog from GitHub commits |
| `/syncrepos` | Sync local code cache, commits, issues, releases, and forum memory |
| `/issues` & `/createissue` | Search/link open GitHub issues or draft & create a new GitHub issue from a thread |
| **Apps → `Push to GitHub Issue`** | Right-click any message in a linked thread to sync it as a GitHub issue comment |
| `/config` | Live-manage encrypted API keys, models, repos, tags, and `/config dev-tools` |
| `/quota` | Live API rate-limit headroom, daily usage, and cooldown status |
| `/faq` & `/quickfix` | Manage Auto-FAQ responses and auto-pinned Quick-Fix cards |
| `/merge` & `/report` | Merge duplicate threads (migrating votes/watchers) or bundle `#general` bugs into forums |
| `/skills` | View, edit, and roll back the hot-reloadable `skills.md` AI playbook |
| `/selfedit` | Owner-only AI code patching, diff preview, GitHub push, and rollback |
| `/status` & `/help` | Live feature toggle dashboard and interactive command directory |

---

## Security Notes

* Never commit `.env`, `bot-memory.db`, or `.bot-secret.salt`.
* Discord-managed API keys are encrypted at rest with **AES-256-GCM** using `BOT_SECRET_KEY`.
* GitHub issue drafts and Discord → GitHub synced comments strip `@mentions` and anonymize non-linked usernames by default so GitHub never gets accidental pings or personal info leaks.
* `/selfedit` is strictly locked to `BOT_OWNER_ID` + Administrator permission, defaults to ephemeral previews, and blocks edits to owner locks, secret decryption, key masking, redaction, and `process.env`.

---

## License

**GNU AGPLv3 (`AGPL-3.0-or-later`)** — see [LICENSE](LICENSE).

Built by **AGENT-M00N** (Discord: `agent_moon`).
