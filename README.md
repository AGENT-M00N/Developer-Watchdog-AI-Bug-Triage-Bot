<p align="center">
  <img src="assets/devhelper-icon.png" alt="DevHelper Icon" width="110" />
</p>

<!-- AUTO:VERSION:START -->
# DevHelper (`v12.32.1`)
<!-- AUTO:VERSION:END -->

![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)
![Discord.js v14](https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white)
![SQLite WAL + FTS5](https://img.shields.io/static/v1?label=SQLite&message=WAL%20%2B%20FTS5&color=003B57&logo=sqlite&logoColor=white)
![License AGPLv3](https://img.shields.io/badge/License-AGPLv3-blue)

An autonomous, self-hosted Discord developer watchdog, AI bug-triage assistant, **built-in Web Control Dashboard**, and **two-way GitHub-synced** support bot built on **Node.js v24+** and **Discord.js v14**.

Runs as a single zero-infrastructure Node.js file using Node 24's built-in `node:sqlite` (WAL mode + FTS5 full-text search) and `node:crypto` (AES-256-GCM encryption) — no external database server, no Docker stack, and no native C++ build tools required. Battle-tested in production managing 160+ tracked forum threads.

📖 **Docs & Website:** https://agent-m00n.github.io/Developer-Watchdog-AI-Bug-Triage-Bot/

---

<!-- AUTO:LATEST_CHANGES:START -->
### What's New in `v12.32.1` (2026-12-31)

- **GitHub Repository Validation & Path
 Encoding:** Added rigorous repository name validation and path encoding via `resolveTrackedRepo` and `encodeGithubRepoPath` to prevent tainted input across GitHub API calls, issue mirroring, release polling, pull request triage, and webhook handlers.
- **Robust HTML-to-Plain-Text Parsing & Entity Decoding:** Replaced fragile regex HTML filters with a robust state-machine HTML tokenizer and a single-pass basic entity decoder (`decodeBasicHtmlEntitiesSinglePass`) inside `stripHtmlToPlainText` to improve reliability and prevent ReDoS vulnerabilities.
- **Pinned-IP Public Document Fetching:** Introduced `fetchPublicDocWithPinnedIp` to resolve and pin IP addresses when validating and fetching external documentation URLs, hardening against server-side request forgery (SSRF).
- **External Document Sync Refactoring:** Split external document syncing into dedicated URL initialization and ID-based fetching/syncing methods (`syncExternalDocUrl` and `syncExternalDocById`), improving error handling and database record maintenance.
- **External Doc URL Security Restrictions:** Strengthened `validatePublicDocUrl` to strictly require HTTPS, forbid embedded credentials or non-standard ports, and block private, local, or raw IP hostnames.
- **HTML Comment Stripping Utility:** Implemented a dedicated `stripHtmlComments` helper function to safely clean up HTML comments in GitHub discussion comments and related text processing.
- **Webhook Sanitization & Tracking:** Enhanced `handleGithubWebhookRequest` to sanitize tracked repository names using `resolveTrackedRepo` and properly validate event payloads against allowlisted repositories.
<!-- AUTO:LATEST_CHANGES:END -->

---

## Complete Feature Breakdown (Expandable)

<details>
<summary><strong>🐞 AI Bug Triage, Code Verification & Intake Automation</strong></summary>

- **Code-Verified Summaries (`/bugsummary` & `/suggestionsummary`):** Reads thread messages, crash logs, screenshots, and PDFs, queries DeepWiki MCP + synced local 1-based line-numbered repo files, and posts a structured dev report with suggested code fixes.
- **Live Code Verification (`/verifybug` & `/auditbugs`):** Cross-checks open bugs against live repo files, commit diffs, and GitHub releases to report `FIXED_IN_CODE`, `FIXED_UNRELEASED`, `STILL_PRESENT`, or `NEEDS_RUNTIME_TEST`.
- **Dev-Style Bug Intake Assistant (`/assist`):** Politely asks reporters for missing reproduction details, steps back automatically if staff reply, and triggers duplicate checks & auto-summaries once clear.
- **2-Stage Semantic Duplicate Detection & Merging (`/merge`):** Compares new posts against open GitHub issues and Discord threads, migrates votes & watchers, and combines linked threads in `/bugsummary`.
- **Zero-AI Crash Fingerprinting & Android Logcat Pre-Parser:** Distills large logcats to crash traces + app frames and hashes stack traces to catch exact duplicate crashes with 0 AI tokens.
- **Ticket-as-Bug-Report Tracking:** Tracks regular ticket text channels under a configured category and/or channel-name keywords inside SQLite alongside forum threads.

</details>

<details>
<summary><strong>🔄 Two-Way GitHub Sync, CI Alerts & Release Tools</strong></summary>

- **GitHub → Discord Live Mirroring (`/issues link`):** ETag-cached polling (`0` quota on `304 Not Modified`) mirrors new GitHub comments, label updates, reopens, and closures into linked Discord threads — auto-tagging threads `FIXED`/`IMPLEMENTED` and pinging subscribed watchers.
- **Discord → GitHub Comment Push (`Apps → Push to GitHub Issue`):** Right-click any message in a linked thread to forward it (plus attachment links) as a formatted, `@mention`-sanitized GitHub comment, or enable `/config dev-tools discord_to_github_comments:True` to auto-push Staff/OP updates without echo loops.
- **Discord → GitHub Close / Reopen Sync:** When linked thread tags change to `FIXED` / `IMPLEMENTED` / `WON'T FIX` / `DECLINED` (or reopen), staff get a 1-tap **`✅ Close on GitHub`** / **`🔄 Reopen on GitHub`** confirmation card — or enable `discord_to_github_status` for automatic syncing.
- **Privacy-Safe Issue Drafting (`/createissue` + Auto-Draft):** Drafts GitHub issues with full-body preview and `@mention`/username stripping, plus optional auto-drafting at 3+ votes or 2+ merged duplicates.
- **24/7 Watchdogs & Changelogs (`/changelog`, `/codeaudit`):** Monitors GitHub Actions CI failures, new releases (with watcher pings), commit diffs, and rotating codebase patrols.

</details>

<details>
<summary><strong>🌐 Built-In Web Control Dashboard & Community Tools</strong></summary>

- **Dark-Mode Web Dashboard (`/dashboard open`):** Manage toggles, thresholds, channels, forums, ticket tracking, FAQs, Quick Fixes, `skills.md`, open bugs, staff memory, and audit logs from your browser via 15-minute single-use magic login links.
- **Sticky Poll Bar (`/poll`):** Keeps interactive **Me too / Upvote**, **Notify when fixed**, and **Notify Devs** buttons at the bottom of open threads with anti-spam quiet-chat & cooldown controls.
- **Auto-FAQ & Quick-Fix Library (`/faq`, `/quickfix`):** Zero-AI pre-filtered chat FAQ responder and auto-pinned Quick-Fix workaround cards with **✅ This Fixed It** / **❌ Didn't Work** self-resolving buttons.
- **Multilingual Natural-Language Commands (`@Bot`):** Staff can trigger safe bot actions in any language with mandatory confirmation cards, while sensitive keys/backups remain hard-blocked from chat.
- **Secret Leak Auto-Scanner & GitHub `#L` Permalink Previews:** Auto-deletes leaked API keys/tokens posted in chat (DMing rotation steps) and expands pasted GitHub `#L14-L32` links with syntax highlighting.

</details>

---

## Commands Reference

<!-- AUTO:COMMANDS:START -->
**35 Slash Commands** & **5 Right-Click Message Apps** *(auto-synced from `index.js`)*:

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
| `/selfedit` | Owner-only: edit bot index.js on GitHub with syntax check, diff preview & Git auto-deploy |
| `/changelog` | Draft & publish a grouped Release Changelog from commits since the latest release (Staff) |
| `/ticket` | Built-in support ticket system (post panels, claim, close, add/remove, transcript & stats) |
| `/macro` | Zero-AI Staff Quick Macros — reusable 1-command canned replies (Staff) |

**Right-Click Message Apps:** `Apps → Run Bug Summary` • `Apps → Pin as Quick Fix` • `Apps → Mark Thread Fixed` • `Apps → Move to Bug Reports` • `Apps → Push to GitHub Issue`
<!-- AUTO:COMMANDS:END -->

---

## Live Feature Toggles

<!-- AUTO:TOGGLES:START -->
**41 Live Feature Toggles** *(manageable in `/dashboard open`, `/config`, or `@Bot`)*:

`auto_tag` • `auto_summary` • `auto_refresh_summary` • `assist_include_suggestions` • `community_tags` • `github_dup` • `auto_merge` • `crash_fingerprint` • `auto_draft_github_issue` • `discord_to_github_comments` • `discord_to_github_status` • `permalink_preview` • `secret_scanner` • `nl_commands` • `auto_faq` • `chat_bug_offer` • `quick_fix` • `quick_fix_pin` • `sticky_poll` • `stale_nudge` • `patrol` • `commit_review` • `skills` • `deepwiki` • `auto_backup` • `auto_digest` • `general_ai_prefilter` • `ai_custom_quickfix` • `chat_fix_learning` • `ticket_bug_tracking` • `auto_update_responder` • `public_board` • `ticket_dm_transcript` • `support_hours` • `shadow_mode` • `ticket_kb_learning` • `sla_alerts` • `pr_triage` • `discussions_sync` • `docs_drift_alerts` • `inbound_webhook_relay`
<!-- AUTO:TOGGLES:END -->

---

## Quick Start & Security Setup

1. **Requirements:** Node.js **v24+** and a Discord Bot with **Message Content Intent** enabled (**Public Bot** set to **OFF** for private single-server deployments).
2. **Install & Configure:**
   ```bash
   git clone https://github.com/AGENT-M00N/Developer-Watchdog-AI-Bug-Triage-Bot.git
   cd Developer-Watchdog-AI-Bug-Triage-Bot
   npm install
   cp .env.example .env
   ```
3. **Recommended `.env` Security Variables:**
   - `DISCORD_TOKEN` — Your Discord bot token.
   - `BOT_OWNER_ID` — Your Discord User ID (strictly locks `/selfedit` and `/backup`).
   - `BOT_SECRET_KEY` — A random 32+ character string for AES-256-GCM encryption of stored keys.
   - `ALLOWED_GUILD_IDS` — Optional comma-separated Discord server IDs (auto-leaves unauthorized servers).
   - `PORT` — HTTP port for health checks and `/dashboard` (match your host's allocated port).
   - `STATUS_SECRET` — Optional secret for detailed `/` diagnostics via header only (`Authorization: Bearer` or `X-Status-Secret`; query-string `?secret=` is disabled).
4. **Start:**
   ```bash
   node index.js
   ```
5. **Open the Dashboard:** Run `/dashboard url base_url:https://your-host` once, then `/dashboard open` to sign in.

---

## License

GNU AGPLv3 (`AGPL-3.0-or-later`) — see [LICENSE](LICENSE) for details.
