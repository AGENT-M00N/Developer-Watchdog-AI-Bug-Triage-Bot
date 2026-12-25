<p align="center">
  <img src="assets/devhelper-icon.png" alt="DevHelper Icon" width="110" />
</p>

<!-- AUTO:VERSION:START -->
# DevHelper (`v12.27.0`)
<!-- AUTO:VERSION:END -->

[![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Discord.js v14](https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org/)
[![SQLite Built-in](https://img.shields.io/badge/SQLite-node%3Asqlite%20(WAL%20%2B%20FTS5)-003B57?logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](LICENSE)

An autonomous, self-hosted Discord developer watchdog, AI bug-triage assistant, **built-in Web Control Dashboard**, and **two-way GitHub-synced** support bot built on **Node.js v24+** and **Discord.js v14**.

Runs as a single zero-infrastructure Node.js file using Node 24's built-in `node:sqlite` (WAL mode + FTS5 full-text search) and `node:crypto` (AES-256-GCM encryption) — **no external database server, no Docker stack, and no native C++ build tools required**. Battle-tested in production managing 160+ tracked forum threads.

📖 **Docs & Website:** [https://agent-m00n.github.io/Developer-Watchdog-AI-Bug-Triage-Bot/](https://agent-m00n.github.io/Developer-Watchdog-AI-Bug-Triage-Bot/)

---

<!-- AUTO:LATEST_CHANGES:START -->
### What's New in `v12.27.0` (2026-12-25)

- **Built-In Dark-Mode Web Control Dashboard (`/dashboard`):** Zero-dependency HTTP dashboard with 15-minute single-use magic login links, 7 live tabs, and pickers for **Primary Bug & Suggestions Forums**, **Monitored Chat Channels**, **Excluded Channels/Forums**, **Bug Ticket Category & Keywords**, **Alert/Confirm/Log Channels**, and **Dev Ping Role**.
- **Ticket-as-Bug-Report Tracking (`ticket_bug_tracking`):** Servers using ticket bots can track bug-report text channels under a chosen category and/or channel-name keywords (e.g. `bug-, ticket-bug`) — unlocking `/bugsummary`, `/verifybug`, `/createissue`, `/assist`, and Dashboard visibility right inside tickets.
- **Zero-AI Chat Pre-Filter + Per-Channel Counters (`general_ai_prefilter`, default `ON`):** Skips casual small talk before calling AI in monitored chat channels and tracks live per-channel AI-passed, AI-skipped, FAQ-hit, and bug-offer stats in the Dashboard.
- **Security Hardening:** Strictly locks `/selfedit` and `/backup` to `.env` `BOT_OWNER_ID` (removes first-Admin claim loophole, defaults `/backup include_salt` to `False`), adds optional `ALLOWED_GUILD_IDS`, makes `STATUS_SECRET` header-only, auto-generates a `0o600` `.bot-secret.key` if `BOT_SECRET_KEY` is unset, and blocks prompt-injected AI Quick-Fix auto-pins behind staff 1-tap approval (`ai_custom_quickfix` default `OFF`).
- **Performance & Scale Upgrades:** Two-pass low-RAM `searchLocalRepos`, capacity-weighted `/quota` headroom math, transactional SQLite writes, weekly `db_retention_days` log/cache cleanup (default `60` days, `0` = forever), `25s` `/assist` debounce, and a reserved manual job slot so background refreshes never block `/bugsummary`.
<!-- AUTO:LATEST_CHANGES:END -->

---

## Screenshots & Preview

> **Privacy Note:** The preview images below are **illustrative AI-generated mockups** created using placeholder server/repository names (`OpenCloud Dev` / `acme/cloud-cli`) to avoid revealing private community or repository information. Real-world Discord embeds, layouts, and bot outputs in live servers can vary.

### 1. Code-Verified Bug Triage (`/bugsummary` & `/verifybug`)
Cross-checks forum bug reports, bug tickets, stack traces, and screenshots against locally synced source files to verify whether a bug is `STILL_PRESENT`, `FIXED_IN_CODE`, or `FIXED_UNRELEASED`, suggest a starter fix, and attach interactive `Me too` / `Notify when fixed` / `Create GitHub Issue` controls.

![Code-Verified Bug Triage Mockup](assets/screenshot-1-bug-triage.png)
*Illustrative AI-generated preview for privacy — actual bot output in real servers may vary.*

### 2. Two-Way GitHub Sync, CI Watchdog & `#L` Code Previews
Mirrors Discord forum threads and GitHub issues bidirectionally (with ETag-cached `304` zero-quota polling), posts CI build alerts, and automatically expands pasted GitHub `#L14-L32` permalinks into syntax-highlighted code snippets.

![Two-Way GitHub Sync and Code Preview Mockup](assets/screenshot-2-github-sync.png)
*Illustrative AI-generated preview for privacy — actual bot output in real servers may vary.*

### 3. Secret Leak Auto-Scanner & 7-Provider `/quota` Health
Automatically detects and deletes exposed Discord, GitHub, AI, AWS, and PEM credentials with DM key-rotation alerts, while `/quota` tracks real-time capacity-weighted usage across the 7-provider AI failover chain and encrypted key vault.

![Secret Leak Auto-Scanner and Quota Dashboard Mockup](assets/screenshot-3-security-quota.png)
*Illustrative AI-generated preview for privacy — actual bot output in real servers may vary.*

---

## Headline Highlights

* **Zero-Infrastructure Single File:** Built on Node.js v24's native `node:sqlite` (WAL + FTS5) and `node:crypto` (AES-256-GCM) — deploy anywhere with `node index.js`.
* **Built-In Dark-Mode Web Control Dashboard (`/dashboard`):** Control all toggles, thresholds, primary Bug/Suggestions forums, monitored chat channels, excluded channels, ticket tracking, FAQs, Quick Fixes, `skills.md`, and audit logs from your browser using single-use 15-minute magic login links — zero extra npm packages.
* **Forum Posts *and* Ticket-Based Bug Tracking:** Works natively with Discord Forums (`#bug-reports`, `#suggestions`) **and** optionally tracks bug-report ticket channels under a chosen category or channel-name prefix (`bug-`, `ticket-bug`).
* **Full Two-Way Discord ↔ GitHub Sync:** ETag-cached `304` polling mirrors GitHub comments, labels, reopens, and closures into Discord, while staff can push Discord replies and close/reopen statuses back to GitHub with echo-loop prevention.
* **Code-Verified Bug Triage & Watchdogs:** Two-pass low-RAM repo search cross-checks reports, screenshots/PDFs, and Android logcats against 1-based line-numbered local files and optional DeepWiki MCP.
* **7-Provider AI Failover & Smart Pre-Filter:** Chains Gemini, Groq, Mistral, NVIDIA NIM, OpenRouter, SambaNova, Cerebras, and custom OpenAI-compatible endpoints with a zero-AI chat pre-filter, capacity-weighted `/quota` math, and circuit breakers.
* **Hardened Security Defaults:** Strict `.env` `BOT_OWNER_ID` locks on `/selfedit` and `/backup`, optional `ALLOWED_GUILD_IDS`, header-only `STATUS_SECRET`, secret-leak auto-scanner, and staff approval gates for AI-invented Quick Fixes.

---

## Complete Feature Breakdown (Expandable)

<details>
<summary><strong>🐞 AI Bug Triage, Ticket Tracking, Code Verification & Intake Automation</strong></summary>

* **Code-Verified Summaries (`/bugsummary` & `/suggestionsummary`):** Reads forum threads or tracked bug ticket channels, attachments, screenshots/PDFs (via cached Gemini Vision), and locally synced 1-based line-numbered source files (+ optional DeepWiki MCP) to produce structured dev reports and starter fix snippets.
* **Ticket-as-Bug-Report Tracking (`ticket_bug_tracking`):** Configure a Ticket Category and/or Ticket Name Keywords in `/dashboard` so channels created by ticket bots are tracked alongside forum threads and support `/bugsummary`, `/verifybug`, `/createissue`, and `/assist`.
* **Auto-Pinned & Auto-Refreshing Summaries:** Automatically pins the summary card, links it from the sticky poll bar, and edits it in place when major new details or merged duplicate threads arrive (reserving 1 job slot for manual staff commands).
* **Live Codebase Verification (`/verifybug` & `/auditbugs`):** Audits open bugs against live repo code, recent commit diffs, and GitHub releases to classify them as `FIXED_IN_CODE`, `FIXED_UNRELEASED`, `STILL_PRESENT`, or `NEEDS_RUNTIME_TEST`.
* **24/7 Code Patrol & Commit Review (`/codeaudit` + Watchdogs):** Runs on-demand or scheduled rotating bug hunts across core repo files and optional senior-dev code reviews on newly pushed commit diffs.
* **Zero-AI Android Logcat Pre-Parser & Crash Fingerprinting:** Distills noisy Android logcats down to crash traces + app frames before calling AI, and hashes stack traces to catch exact duplicate crashes with **0 AI tokens**.
* **Hybrid FTS5 + Two-Stage Duplicate & Regression Detection:** Combines local SQLite FTS5 retrieval + recent open catalogs with side-by-side full-body AI verification across both Discord threads and open GitHub issues, plus regression heads-ups against previously `FIXED` threads.
* **Optional Auto-Merge & Appeal Flow (`/merge` + `/config auto-merge`):** Merges duplicate threads into the canonical original thread (copying details/attachments, migrating votes & watchers, and combining both threads in `/bugsummary`), with a **🙋 This is a Different Bug** appeal button for reporters.
* **Developer-Style Bug Intake Assistant (`/assist`):** Politely asks reporters for missing repro details (in `auto` or `manual` mode) with a 25-second debounce so users finish uploading screenshots first.

</details>

<details>
<summary><strong>🌐 Built-In Web Control Dashboard & Channel Controls</strong></summary>

* **1-Tap Magic Login (`/dashboard open`):** Generates a private, single-use 15-minute link that opens a 6-hour `HttpOnly` CSRF-protected browser session directly from the bot's built-in Node.js HTTP server.
* **7 Interactive Tabs:** Overview (with live per-channel AI pre-filter & FAQ hit counters), Toggles & Settings, FAQs, Quick Fixes, `skills.md` Playbook Editor with rollback, Open Bugs & Staff Memory, and Filterable Audit Logs.
* **Full Channel, Forum & Ticket Pickers:** Select your Primary Bug Reports Forum, Suggestions Forum, Monitored Chat Channels (for Auto-FAQ & AI Pre-Filter), Excluded Channels/Forums/Categories, Bug Ticket Category + Keywords, Dev Alert / Confirm / Log Channels, and Dev Notify Ping Role straight from the browser.
* **Security Boundary:** API keys (`/config key-add`), SQLite backups (`/backup`), and `/selfedit` stay strictly inside Discord and are never exposed to the web UI.

</details>

<details>
<summary><strong>🔄 Two-Way GitHub Sync, CI Alerts & Release Tools</strong></summary>

* **GitHub → Discord Live Mirroring (`/issues link`):** ETag-cached polling (`0` quota on `304 Not Modified`) mirrors new GitHub comments, label updates, reopens, and closures into linked Discord threads — auto-tagging threads `FIXED`/`IMPLEMENTED` and pinging subscribed watchers.
* **Discord → GitHub Comment Push (`Apps → Push to GitHub Issue`):** Right-click any message in a linked thread to forward it (plus attachment links) as a formatted, `@mention`-sanitized GitHub comment, or enable `discord_to_github_comments` for auto-push without echo loops.
* **Discord → GitHub Close / Reopen Sync:** Prompts staff with a 1-tap **`✅ Close on GitHub`** / **`🔄 Reopen on GitHub`** button when linked thread tags change — or enable `discord_to_github_status` for automatic syncing.
* **Privacy-Safe Issue Drafting (`/createissue` + Auto-Draft):** Drafts GitHub issues with full-body previews and `@mention`/username stripping; optionally auto-drafts a 1-tap card at `3+` votes or `2+` merged duplicates.
* **One-Command Release Changelog Drafter (`/changelog`):** Collects commits since the latest GitHub release (or last N days), groups them cleanly, and provides **Edit** and **Publish** buttons.

</details>

<details>
<summary><strong>💬 Community Support, AI Pre-Filter, FAQs & Quick Fixes</strong></summary>

* **Zero-AI Chat Pre-Filter (`general_ai_prefilter`, default `ON`):** Filters casual small talk before calling AI in monitored chat channels and tracks live per-channel passed/skipped/FAQ/bug-offer counts in `/dashboard`.
* **Monitored Chat Channels:** Pin Auto-FAQ and 1-tap Bug Report Offers to specific channels (e.g. `#general`, `#support`) so other channels and bug tickets are never disturbed.
* **Safe Auto-Pinned Quick Fixes (`/quickfix`):** Staff-approved Quick-Fix library cards auto-pin cleanly with **✅ This Fixed It** / **❌ Didn't Work** buttons. AI-invented custom workarounds require 1-tap staff approval by default (`ai_custom_quickfix: OFF`) and strip links/invites when enabled.
* **Sticky Poll Bar & One-Tap Chat Bundling (`/report`):** Keeps `Me too` / `Notify when fixed` / `Notify Devs` anchored at the bottom of open threads and bundles multi-message chat bug reports into forum threads automatically.

</details>

---

## Requirements

* **Node.js v24.0+** (required for built-in `node:sqlite` and `process.loadEnvFile`)
  * *Host tip (Wispbyte / Pterodactyl / Railway):* Select a Node 24 image/runtime in your startup settings, or run `nvm use 24` on a VPS.
* A Discord Bot application with **Message Content Intent** enabled (and `Manage Messages` / `Manage Threads` permissions for auto-delete & forum tagging)
* At least one AI API key (Gemini, Groq, NVIDIA NIM, OpenRouter, Mistral, SambaNova, or Cerebras)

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
   Set these recommended variables in `.env`:
   * `DISCORD_TOKEN` — your Discord bot token
   * `BOT_OWNER_ID` — your Discord User ID (strictly required for `/selfedit` and locks `/backup`)
   * `BOT_SECRET_KEY` — random 32+ char string for AES-256-GCM encryption of Discord-managed API keys
   * `ALLOWED_GUILD_IDS` *(recommended)* — comma-separated Discord Server ID(s) allowed to run the bot
   * `PORT` — HTTP server port for the Web Dashboard & health check (match your host's allocated port)
   * `DASHBOARD_URL` *(optional)* — public `https://...` or `http://host:port` base URL for `/dashboard open`
   * `GITHUB_REPOS` — comma-separated `owner/repo` list + at least one AI provider key
4. **Start the bot:**
   ```bash
   node index.js
   ```
5. **Open the Web Control Dashboard:**
   Run `/dashboard url base_url:https://your-url` (or `http://IP:PORT`), then `/dashboard open` in Discord.

---

## Slash Commands & Message Apps

<details>
<summary><strong>📋 View Complete Command Reference (Auto-Synced)</strong></summary>

<!-- AUTO:COMMANDS:START -->
**33 Slash Commands** & **5 Right-Click Message Apps** *(auto-synced from `index.js`)*:

| Command | Description |
| :--- | :--- |
| `/help` | Show all commands, detailed options, permissions & automation features |
| `/ping` | Check bot latency, active AIs, memory & quota health |
| `/dashboard` | Open the built-in dark-mode Web Control Dashboard via a 1-tap magic login link (Staff/Admin) |
| `/snooze` | Temporarily silence/pause all auto bot replies in this thread or channel (Staff) |
| `/status` | Full ON/OFF dashboard of EVERY feature, command, AI provider, repo, channel & library (Staff) |
| `/backup` | Create & download a consistent WAL-safe SQLite database backup (Admin only) |
| `/digest` | Generate a zero-AI staff bug & triage digest (open bugs by app, stale threads, activity) |
| `/createissue` | Draft & create a GitHub issue from this bug/suggestion thread with confirmation (Staff) |
| `/topbugs` | Rank open bugs by affected users ("Me too" count) & priority (Staff only) |
| `/syncrepos` | Refresh local GitHub files, team commits & forum memory (Staff only) |
| `/bugsummary` | Summarize bug thread & locate exact buggy lines via DeepWiki + local code |
| `/suggestionsummary` | Read a suggestion thread & plan how devs can code it in the repo |
| `/verifybug` | Verify against LIVE code, diffs & releases whether this thread is fixed or still present |
| `/auditbugs` | Batch-verify open forum bugs against live code & latest releases (Staff only) |
| `/codeaudit` | Act like a senior dev: hunt for hidden bugs/crashes in live repo files (Staff only) |
| `/assist` | Dev-style bug intake assistant: ask reporters for missing details (manual or auto mode) |
| `/poll` | Manage sticky poll bar per thread & see who pressed each button (Staff) |
| `/issues` | Search GitHub issues & link Discord threads (including DUPLICATE) for live GitHub sync (Staff) |
| `/cancel` | Cancel an in-progress summary or @mention Q&A (Staff only) |
| `/quota` | View remaining AI requests, tokens, cooldowns & GitHub API budget (Staff only) |
| `/logs` | Inspect bot audit logs: tag changes, commits, config edits & errors (Staff only) |
| `/team` | Link Discord team members to GitHub usernames & view team moves (Staff only) |
| `/forums` | Exclude/include forums or channels & set forum app, type, importance & notes live |
| `/skills` | Enable, disable, view, live-edit, upload, or rollback skills.md directly from Discord |
| `/memory` | Manage persistent staff knowledge notes the bot remembers (Staff only) |
| `/config` | Manage API keys, models, repos, tags & automation live from Discord (Admin/Staff) |
| `/claim` | Dev case ownership: claim a bug/suggestion, release it, or list active dev claims (Staff) |
| `/report` | Quickly submit a bug report or suggestion — no tags or titles needed! |
| `/merge` | Merge a duplicate thread into the original thread (copies info, votes & watchers, Staff) |
| `/faq` | Manage zero-flood auto-FAQ replies for #general (downloads, bug reporting, custom server FAQs) |
| `/quickfix` | Manage & pin simple user-fixable workarounds in bug threads (auto-pin + worked/failed buttons) |
| `/selfedit` | Owner-only: edit bot index.js on GitHub with syntax check, diff preview & Wispbyte auto-deploy |
| `/changelog` | Draft & publish a grouped Release Changelog from commits since the latest release (Staff) |

**Right-Click Message Apps:** `Apps → Run Bug Summary` • `Apps → Pin as Quick Fix` • `Apps → Mark Thread Fixed` • `Apps → Move to Bug Reports` • `Apps → Push to GitHub Issue`
<!-- AUTO:COMMANDS:END -->

</details>

<details>
<summary><strong>🎛️ Live Feature Toggles (Auto-Synced)</strong></summary>

<!-- AUTO:TOGGLES:START -->
**29 Live Feature Toggles** *(manageable in `/dashboard open`, `/config`, or `@Bot`)*:

`auto_tag` • `auto_summary` • `auto_refresh_summary` • `assist_include_suggestions` • `community_tags` • `github_dup` • `auto_merge` • `crash_fingerprint` • `auto_draft_github_issue` • `discord_to_github_comments` • `discord_to_github_status` • `permalink_preview` • `secret_scanner` • `nl_commands` • `auto_faq` • `chat_bug_offer` • `quick_fix` • `quick_fix_pin` • `sticky_poll` • `stale_nudge` • `patrol` • `commit_review` • `skills` • `deepwiki` • `auto_backup` • `auto_digest` • `general_ai_prefilter` • `ai_custom_quickfix` • `ticket_bug_tracking`
<!-- AUTO:TOGGLES:END -->

</details>

---

## Security Notes

* **Keep Public Bot OFF** in the Discord Developer Portal (**Bot → Public Bot → Off**) and set `ALLOWED_GUILD_IDS` in `.env` so unauthorized servers cannot invite the bot or share global toggles.
* **Always set `BOT_OWNER_ID` and `BOT_SECRET_KEY`** in `.env`. `/selfedit` refuses to run unless `BOT_OWNER_ID` is set in `.env`, `/backup` is locked to `BOT_OWNER_ID` with `include_salt` defaulting to `False`, and if `BOT_SECRET_KEY` is omitted the bot generates a local `0o600` `.bot-secret.key` file instead of reusing `DISCORD_TOKEN`.
* **Never commit `.env`, `bot-memory.db`, `.bot-secret.salt`, or `.bot-secret.key`.**
* **Use HTTPS** (e.g. via a reverse proxy, Cloudflare, or `.wisp.uno`) when accessing `/dashboard` on untrusted networks. `STATUS_SECRET` diagnostics accept headers only (`Authorization: Bearer` or `X-Status-Secret`) — query-string `?secret=` is disabled.

---

## Automated Docs & 1-Click Revert

This repository includes two GitHub Actions workflows so pushing a new `index.js` keeps documentation current without disturbing custom sections:
* **`.github/workflows/auto-docs-release.yml`:** Runs `scripts/sync-readme.mjs` on pushes to `index.js`, updating only the `<!-- AUTO:... -->` markers in `README.md`, appending to `CHANGELOG.md`, and creating a GitHub Release whenever `BOT_VERSION` bumps.
* **`.github/workflows/revert-readme.yml`:** Run manually from **GitHub → Actions → Revert Last Auto-README Update** to restore `README.md` and `CHANGELOG.md` from before the last auto-sync without touching `index.js`.

---

## License

GNU AGPLv3 (`AGPL-3.0-or-later`) — see [LICENSE](LICENSE).

Built by **AGENT-M00N** (Discord: `agent_moon`).
