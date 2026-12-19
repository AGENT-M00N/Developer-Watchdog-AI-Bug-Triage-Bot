# 🤖 DevHelper

> **An autonomous Discord developer watchdog, AI bug-triage assistant, and GitHub-synced support bot — powered by Node.js v24+, Discord.js v14, built-in SQLite (FTS5), and multi-provider AI failover.**

![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)
![Discord.js](https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-Built--in%20node%3Asqlite%20(FTS5)-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-GNU%20AGPLv3-blue)

**DevHelper** replaces 4–5 separate support and developer bots with a single, self-hosted Node.js application. It requires **no external database server**, **no Docker stack**, and **no native C++ build tools** — everything runs on Node 24's built-in `node:sqlite` (with FTS5 full-text search) and `node:crypto` (AES-256-GCM encryption).

---

## 📑 Table of Contents

1. [Why DevHelper?](#-why-devhelper)
2. [Core Capabilities](#-core-capabilities)
3. [Requirements](#-requirements)
4. [Quick Start & Setup Guide](#-quick-start--setup-guide)
5. [Discord Bot Permissions & Intents](#-discord-bot-permissions--intents)
6. [Environment Variables Reference](#-environment-variables-reference)
7. [Complete Command Directory](#-complete-command-directory)
   - [Bug & Suggestion Analysis](#bug--suggestion-analysis)
   - [GitHub Sync, Releases & Issue Tracking](#github-sync-releases--issue-tracking)
   - [Thread Management & Community UX](#thread-management--community-ux)
   - [Playbooks, Auto-FAQ & Quick Fixes](#playbooks-auto-faq--quick-fixes)
   - [Configuration, Quota & Administration](#configuration-quota--administration)
   - [Right-Click Context Menus](#right-click-context-menus)
   - [@Mention Assistant & Natural-Language Commands](#mention-assistant--natural-language-commands)
8. [How Key Systems Work](#-how-key-systems-work)
9. [Security & Hardening](#-security--hardening)
10. [HTTP Health & Diagnostics Server](#-http-health--diagnostics-server)
11. [Deployment Tips (Wispbyte / VPS / Railway)](#-deployment-tips-wispbyte--vps--railway)
12. [License & Attribution](#-license--attribution)

---

## ✨ Why DevHelper?

Most Discord support servers struggle with the same repetitive workflow: users post vague bug reports in `#general`, duplicate reports pile up in forums, devs manually hunt through code to check if an old bug is already fixed, and staff copy-paste the same answers all day.

DevHelper solves this end-to-end:
* **Zero External Dependencies for Storage:** Uses `node:sqlite` in WAL mode with FTS5 full-text search for threads, commits, GitHub issues, releases, votes, watchers, FAQs, quick fixes, audit logs, and quota telemetry.
* **Code-Verified Intelligence:** Instead of hallucinating fixes, DevHelper caches your GitHub repositories locally on disk (with 1-based line numbers) and optionally queries **DeepWiki MCP** to verify exact file paths, symbols, and line numbers.
* **Free-Tier Friendly AI Engine:** Chains up to **7 built-in AI providers** (plus custom OpenAI-compatible endpoints) with automatic failover, circuit breakers, fast vs. heavy model routing, and background quota reservation.
* **100% Configurable Without Hardcoding:** Track one repo or multiple projects simultaneously via `GITHUB_REPOS` or `/config`. Customize the bot's identity (`BOT_NAME`, `PROJECT_NAME`, `PROJECT_URL`), live playbooks (`skills.md`), Auto-FAQs, and Quick Fixes right from Discord.

---

## 🚀 Core Capabilities

### 1. Code-Verified Bug Triage & Feature Planning
* **`/bugsummary`:** Reads the thread transcript, attached logs/crash files, and screenshots/PDFs (via cached Gemini Vision extraction), cross-checks DeepWiki MCP + local line-numbered source files, and outputs a clean mobile-friendly embed with root cause, suspected file/line locations, and a targeted code fix. Automatically pins the summary and can edit it in place as new details arrive.
* **`/suggestionsummary`:** Turns feature-request threads into actionable developer roadmaps—listing exact existing files to hook into, new files to create, step-by-step implementation tasks, and starter code.
* **`/verifybug` & `/auditbugs`:** Compares reported bugs against live `main` branch code, recent commit diffs, and GitHub release timestamps to classify them as `FIXED_IN_CODE`, `FIXED_UNRELEASED`, `STILL_PRESENT`, or `NEEDS_RUNTIME_TEST`.
* **`/codeaudit` & 24/7 Watchdog:** Proactively scans repo source files and freshly pushed commits for real, high-signal bugs (null-safety crashes, race conditions, lifecycle leaks, bad bounds) and alerts your dev channel.

### 2. Autonomous Forum Triage & Duplicate Detection
* **Two-Stage Semantic Duplicate Detection:** Compares new threads against your **full open GitHub issue catalog** and **open Discord threads** by meaning (not brittle exact keywords), then runs a dedicated side-by-side verification pass to prevent false positives.
* **Zero-AI Crash Stack-Trace Fingerprinting:** Extracts and hashes crash stack traces from thread messages and log attachments before touching AI quota, catching exact duplicate crashes instantly at zero token cost.
* **Smart Tag Automation & Legacy Protection:** Suggests or applies forum status & priority tags while respecting manual staff overrides, pinned guide posts, excluded forums/tags, and **legacy thread protection** (pre-existing threads are indexed for search without ever having their tags auto-modified). Closing tags (`FIXED`, `IMPLEMENTED`, `DUPLICATE`, `WON'T FIX`) support staff confirmation buttons.
* **Regression Heads-Up:** Flags when a new bug semantically matches a previously `FIXED` thread so developers can catch regressions early.

### 3. Deep GitHub Watchdog (ETag-Cached)
* **Zero-Quota Polling on `304 Not Modified`:** Uses GitHub ETags for commits, releases, open/closed issues, issue comments, and GitHub Actions CI runs.
* **Live Two-Way Issue Awareness:** Link Discord threads to GitHub issues (`/issues link`) or promote a thread directly into a new GitHub issue (`/createissue` with staff confirmation). New GitHub comments, label updates, and reopen events mirror into the linked Discord thread—and when a GitHub issue closes, the linked Discord thread automatically syncs to `FIXED` / `IMPLEMENTED` and notifies waiting users.
* **CI Build Failure Alerts:** Automatically notifies your configured dev alert channel when a GitHub Actions workflow fails or times out, mapping GitHub usernames to Discord staff via `/team link`.
* **Release-Aware Watcher Notifications:** Tracks users who clicked **Notify when fixed** and can notify them both when a fix lands and when the next GitHub release ships.

### 4. Community UX & Support Automation
* **Sticky Action Poll Bar:** Keeps a compact, anti-spam action bar at the bottom of open forum threads with **Me too / Upvote**, **Notify when fixed**, and **Notify Devs** buttons (with configurable quiet timers, cooldowns, and vote-milestone alerts).
* **Bug Intake Assistant (`/assist`):** Politely asks reporters 2–3 targeted developer questions *only* when critical details (version, environment, repro steps, logs) are missing—staying completely silent when a report is already clear.
* **Auto-Pinned Quick-Fix Cards (`/quickfix`):** Detects known user-fixable issues (cache glitches, login loops, setup steps), pins a step-by-step workaround card with **✅ This Fixed It** and **❌ Didn't Work** buttons, and automatically resolves or escalates based on the user's feedback.
* **Anti-Flood AI Auto-FAQ (`/faq`):** Semantically answers common questions in normal chat channels (`#general`) with per-channel and per-FAQ cooldowns, silent notifications, and a **Dismiss** button.
* **Effortless Chat-to-Forum Bundling (`/report` & Context Menu):** Bundles a user's surrounding chat messages, replies, and screenshots into a properly formatted forum thread in one tap.

### 5. Multi-Provider AI Failover & Quota Guardrails
* Supports **Mistral**, **NVIDIA NIM**, **OpenRouter**, **SambaNova**, **Cerebras**, **Groq**, **Google Gemini**, plus **custom OpenAI-compatible providers** configurable live via `/config`.
* **Tiered Routing:** Routes background triage, FAQ classification, and lightweight tasks to fast/cheap models while reserving heavy reasoning models for `/bugsummary`, `/suggestionsummary`, `/verifybug`, and `/codeaudit`.
* **Proactive Throttling:** Tracks per-minute (RPM/TPM) and daily (RPD) usage, parses live rate-limit headers, applies automatic circuit breakers on provider outages, and pauses non-essential background AI when daily quota headroom drops below your reserve threshold (default `25%`).

### 6. Hot-Reloadable Playbook (`skills.md`) & Owner-Locked `/selfedit`
* **`skills.md` Playbook (`/skills`):** Teach the bot your project's architecture, triage rules, and known quirks in Markdown. Edits take effect immediately with automatic revision history and rollback.
* **Owner-Locked `/selfedit`:** Lets the bot owner draft surgical patches to `index.js`, validate syntax via `vm.Script`, inspect a `.diff` preview privately, push straight to GitHub (triggering auto-deploy on hosts like Wispbyte), or roll back a previous commit—protected by hardcoded security blocks.

---

## 📋 Requirements

* **Node.js v24.0.0+** *(required for built-in `node:sqlite` and `process.loadEnvFile`)*
* A **Discord Bot Application** from the [Discord Developer Portal](https://discord.com/developers/applications)
* **At least one AI Provider API key** (Gemini, Groq, NVIDIA NIM, OpenRouter, Mistral, SambaNova, or Cerebras)
* *(Optional, strongly recommended)* A **GitHub Personal Access Token** (`GITHUB_TOKEN`) to raise GitHub API rate limits from 60 req/hr to 5,000 req/hr and support private repositories.

---

## 🛠️ Quick Start & Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/AGENT-M00N/devhelper-bot.git
cd devhelper-bot
```

### 2. Install Dependencies
```bash
npm install
```
*(Only two npm packages are required: `discord.js` and `@google/genai`.)*

### 3. Configure Environment Variables
Copy the template file and fill in your credentials:
```bash
cp .env.example .env
```
At minimum, configure:
* `DISCORD_TOKEN` — your Discord bot token
* `BOT_SECRET_KEY` — a long random passphrase used to AES-256-GCM encrypt keys stored via `/config`
* `GITHUB_REPOS` — comma-separated `owner/repo` list to watch (e.g., `myorg/my-app,myorg/my-api`)
* At least one AI key (e.g., `GEMINI_API_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, or `OPENROUTER_API_KEY`)

### 4. Start the Bot
```bash
npm start
```
*(or `node index.js`)*

### 5. First-Time Setup Inside Discord
Once the bot is online in your server, run these commands to finish setup:
1. `/syncrepos` — Downloads your GitHub repos locally and indexes existing forum threads (marking pre-existing threads as legacy-protected).
2. `/status` — View the master dashboard of all modules, providers, and channels.
3. `/config` — Configure staff log, tag confirmation, and dev alert channels, plus toggle automation features (`auto_tag`, `assist_mode`, `auto_summary`, `patrol`, `commit_review`, etc.).
4. `/forums set` — *(Optional)* Assign specific forums to a tracked project/repo, type (`bug`/`suggestion`), and priority weight.
5. `/skills edit` — Customize `skills.md` with your project's architecture and triage rules.
6. `/team link` — Link Discord staff accounts to their GitHub usernames for commit attribution and CI alerts.

---

## 🔐 Discord Bot Permissions & Intents

### Required Gateway Intents
Enable the following in **Discord Developer Portal → Bot → Privileged Gateway Intents**:
* **Message Content Intent** *(Required)* — needed to read bug reports, screenshots, Auto-FAQ messages, and `@Bot` mentions.
* *(Guilds and Guild Messages are standard non-privileged intents enabled automatically by the bot.)*

### Recommended Bot Permissions
When generating your OAuth2 invite URL (`bot` + `applications.commands` scopes), grant:
* `View Channels`
* `Send Messages` & `Send Messages in Threads`
* `Create Public Threads` & `Manage Threads` *(required for applying tags, merging/locking duplicates, and creating reports from chat)*
* `Embed Links` & `Attach Files`
* `Read Message History`
* `Manage Messages` *(required for auto-pinning summaries & Quick-Fix cards)*

### Access Control Tiers
* **Everyone (Community):** `/report`, `/help`, `/ping`, sticky poll buttons (`Me too`, `Notify when fixed`), Quick-Fix feedback buttons (OP), and sandboxed OP Q&A (up to 3 turns in their own open thread).
* **Staff (`Manage Messages`):** Triage commands, `/bugsummary`, `/suggestionsummary`, `/verifybug`, `/auditbugs`, `/codeaudit`, `/issues`, `/merge`, `/claim`, `/snooze`, `/faq`, `/quickfix`, `/skills`, `/memory`, `/team`, `/logs`, `/quota`, `/status`, `@Bot` Q&A & natural-language commands.
* **Administrators (`Administrator`):** `/config` (keys, repos, automation toggles), `/forums` rules, `/backup`, and global FAQ/Quick-Fix settings.
* **Bot Owner (`BOT_OWNER_ID` + `Administrator`):** `/selfedit` (code patching, GitHub push-deploy, and rollback).

---

## ⚙️ Environment Variables Reference

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `DISCORD_TOKEN` | **Yes** | — | Discord bot token |
| `BOT_SECRET_KEY` | **Yes** | — | Passphrase used for AES-256-GCM encryption of Discord-managed API keys |
| `BOT_NAME` | No | `DevHelper` | Display name used in prompts, headers, and User-Agent |
| `PROJECT_NAME` | No | `your project` | Your project/organization name injected into AI system prompts |
| `PROJECT_URL` | No | `https://github.com` | Project URL sent in OpenRouter `HTTP-Referer` headers |
| `GITHUB_REPOS` | No* | *(empty)* | Comma-separated `owner/repo` list to sync and watch *(also editable via `/config`)* |
| `GITHUB_TOKEN` | No | — | GitHub PAT for higher rate limits (5,000 req/hr), private repos, and `/createissue` |
| `GEMINI_API_KEY` | No* | — | Google Gemini API key (also powers cached Vision OCR for screenshots/PDFs) |
| `GEMINI_MODEL` | No | `gemini-4-hydrogen` | Primary Gemini model override |
| `GROQ_API_KEY` | No* | — | Groq API key (great for fast-tier triage & routing) |
| `NVIDIA_API_KEY` | No* | — | NVIDIA NIM API key |
| `OPENROUTER_API_KEY` | No* | — | OpenRouter API key |
| `MISTRAL_API_KEY` | No* | — | Mistral API key |
| `SAMBANOVA_API_KEY` | No* | — | SambaNova API key |
| `CEREBRAS_API_KEY` | No* | — | Cerebras API key |
| `DEEPWIKI_ENABLED` | No | `true` | Enable/disable DeepWiki MCP codebase queries for public repos |
| `DEEPWIKI_MCP_URL` | No | `https://mcp.deepwiki.com/mcp` | DeepWiki MCP endpoint URL |
| `DEEPWIKI_API_KEY` | No | — | Optional API key for private/authenticated DeepWiki MCP endpoints |
| `BOT_OWNER_ID` | No | — | Comma-separated Discord User ID(s) locked as `/selfedit` owner(s) |
| `BOT_GITHUB_REPO` | No | — | `owner/repo` of this bot's own repo for `/selfedit` push-deploy |
| `BOT_GITHUB_BRANCH` | No | `main` | Target branch for `/selfedit` commits |
| `BOT_GITHUB_FILE` | No | `index.js` | Target source file path for `/selfedit` |
| `BOT_GITHUB_TOKEN` | No | — | Fine-grained GitHub PAT (`Contents: Read & Write`) scoped **only** to `BOT_GITHUB_REPO` |
| `EXCLUDED_FORUM_TAGS` | No | `fixed,won't fix,...` | Comma-separated tag names treated as closed/resolved |
| `EXCLUDED_FORUM_IDS` | No | *(empty)* | Comma-separated Forum/Channel/Category IDs completely ignored by the bot |
| `PORT` | No | `3000` | Port for the built-in HTTP health & diagnostics server |
| `STATUS_SECRET` | No | — | Secret token to unlock full JSON diagnostics on the HTTP endpoint |

*\*Configure at least one AI provider key via `.env` or `/config key-add`. API keys added through Discord are encrypted at rest in `bot-memory.db`.*

---

## 📖 Complete Command Directory

### Bug & Suggestion Analysis
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/bugsummary [repo]` | Staff | Full bug triage with screenshots/logs, DeepWiki + local line-numbered code, and fix snippet |
| `/suggestionsummary [repo]` | Staff | Generates a feature dev plan, target files, implementation steps, and starter code |
| `/verifybug [repo]` | Staff | Audits live `main` code, recent diffs, and releases to verify if a bug is fixed or still present |
| `/auditbugs` | Staff | Batch-verifies open forum bugs against live code and latest GitHub releases |
| `/codeaudit` | Staff | Senior-dev proactive bug hunt across synced repository files |
| `/cancel [all]` | Staff | Immediately aborts an in-progress AI summary or `@mention` job |

### GitHub Sync, Releases & Issue Tracking
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/syncrepos` | Staff | Syncs local GitHub code cache, commits, open/closed issues, releases, CI runs, and forum DB |
| `/issues` | Staff | Search open GitHub issues or link a Discord thread (including `DUPLICATE`) for live comment mirroring & auto-`FIXED` sync |
| `/createissue [repo] [title]` | Staff | Drafts and creates a sanitized GitHub issue directly from a Discord thread (with confirmation card) |
| `/team` | Staff | `link` / `unlink` / `list` / `activity` — maps Discord staff to GitHub usernames and tracks dev velocity |

### Thread Management & Community UX
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/report` | Everyone | Quickly submit a bug report or suggestion from anywhere — auto-generates title, tags, and thread |
| `/assist` | Staff | `start` / `stop` / `status` / `mode` — control the dev-style bug-intake assistant per thread or server-wide |
| `/claim` | Staff | `take` / `release` / `list` — developer ownership assignment for open bugs and suggestions |
| `/merge` | Staff | Merges a duplicate thread into the original thread (copies messages, attachments, `Me too` votes, and watchers; optionally locks duplicate) |
| `/poll` | Staff | Manage the sticky `Me too` / `Notify when fixed` / `Notify Devs` bar per thread and inspect voters |
| `/topbugs [app] [limit]` | Staff | Zero-AI ranking of open bugs by affected user count (`Me too` votes), priority tags, forum importance, and age |
| `/digest [days] [public]` | Staff | Zero-AI staff digest: opened vs. closed counts, open backlog by project, oldest stale bugs, top voted bugs, and top contributors |
| `/snooze` | Staff | Temporarily silence all automated bot replies in a thread or channel while devs diagnose (5m–24h) |

### Playbooks, Auto-FAQ & Quick Fixes
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/skills` | Staff | `enable` / `disable` / `status` / `view` / `edit` / `append` / `upload` / `history` / `rollback` / `reset` — live-manage `skills.md` |
| `/faq` | Staff / Admin | `list` / `post` / `add` / `edit` / `toggle` / `remove` / `test` / `settings` / `reset` — manage anti-flood AI Auto-FAQ for chat channels |
| `/quickfix` | Staff / Admin | `list` / `post` / `add` / `edit` / `toggle` / `remove` / `settings` / `reset` — manage auto-pinned workaround cards in bug threads |
| `/memory` | Staff | `add` / `list` / `remove` — persistent server knowledge notes remembered across Q&A |

### Configuration, Quota & Administration
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/status` | Staff | Master tabbed ON/OFF dashboard of every feature, provider, repo, channel, and library |
| `/config` | Admin / Staff | Live-manage encrypted API keys (via modal), custom providers, models, repos, tags, channels, and automation toggles with zero restart |
| `/forums` | Admin / Staff | `exclude` / `include` / `set` / `unset` / `list` — exclude forums/categories or bind a forum to a specific repo/app, type, and importance |
| `/quota [refresh]` | Staff | Live remaining AI requests/tokens, per-minute usage, active cooldowns, and GitHub API rate-limit status |
| `/logs [category] [limit]` | Staff | Inspect SQLite audit logs (tag changes, commits, config updates, summaries, errors) |
| `/backup` | Admin | Exports a consistent WAL-safe SQLite snapshot (auto-gzipped if large) directly to Discord |
| `/selfedit` | Owner + Admin | Draft AI patches to `index.js`, run `vm.Script` syntax checks, inspect `.diff`, push to GitHub, or roll back |
| `/help [command] [public]` | Everyone | Interactive category-based command directory and per-command usage guide |
| `/ping` | Everyone | Latency, uptime, RAM usage, active AI chain, SQLite memory counts, and quota health |

### Right-Click Context Menus
Right-click (or long-press on mobile) any message → **Apps**:
* **Run Bug Summary:** Trigger `/bugsummary` directly from any message inside a thread.
* **Pin as Quick Fix:** Turn any helpful workaround message into a formatted, pinned Quick-Fix card (with option to save to the reusable library).
* **Mark Thread Fixed:** Quickly apply the `FIXED` tag and notify waiting subscribers.
* **Move to Bug Reports:** Bundle a user's surrounding chat messages, replies, and screenshots from `#general` into a clean `#bug-reports` forum post.

### `@Mention` Assistant & Natural-Language Commands
* **For Staff (`@DevHelper <question or request>`):**
  * **4-Lane Smart Q&A:** Automatically routes questions to `bot_self` (inspects the bot's own commands, live ON/OFF settings, runtime errors, and `index.js` lines), `code` (searches synced repo source files), `project` (queries SQLite threads, commits, releases, team activity, and logs), or `general`.
  * **Multilingual Natural-Language Actions:** Talk to the bot naturally in any language (e.g., *"mark this thread fixed"*, *"merge this into #123"*, *"snooze here for 2 hours"*, *"link issue #42"*, *"pin a quick fix"*). Every state-changing action displays a clear preview with **Confirm / Cancel** buttons before executing—and sensitive actions (API keys, secrets, backups, repo deletion) are strictly blocked from natural language.
* **For Thread OPs (`@DevHelper <question>` inside their own open thread):**
  * Sandboxed, friendly helper (capped at 3 turns per thread) that answers simple questions about their thread (like whether to upload logs/recordings) without exposing internal staff data, code, or commands.

---

## 🧠 How Key Systems Work

### Built-In SQLite Architecture (`bot-memory.db`)
DevHelper stores all state locally in a single SQLite WAL database (`bot-memory.db`):
* **Indexed Tables + FTS5:** `threads` (`threads_fts`), `commits` (`commits_fts`), `github_issues` (`github_issues_fts`)
* **Community & Workflow State:** `bug_votes`, `thread_watchers`, `poll_dev_clicks`, `pending_confirmations`, `pending_github_issues`, `faq_entries`, `quick_fixes`, `snoozed_channels`
* **Operations & Telemetry:** `kv_config`, `secrets` (AES-256-GCM), `attachment_cache` (cached Gemini Vision OCR), `releases`, `ci_runs`, `code_audits`, `team_links`, `team_activity`, `audit_logs`, `staff_notes`, `skills_history`, `quota_daily`, `self_edits`

### Dynamic Multi-Repo Routing
When `GITHUB_REPOS` contains multiple repositories (e.g., `org/mobile-app,org/desktop-app`), DevHelper automatically derives project keys from repo names, isolates duplicate detection per project, routes `/bugsummary`, `/createissue`, and release notifications to the matching repo, and lets admins bind specific forums to specific projects via `/forums set`.

---

## 🛡️ Security & Hardening

* **Encrypted Secrets at Rest:** API keys configured via Discord modals are encrypted using **AES-256-GCM** with a scrypt-derived key from `BOT_SECRET_KEY` + `.bot-secret.salt`.
* **Global Secret Redaction:** `redactSecrets()` scrubs live tokens and common API key patterns (`github_pat_`, `ghp_`, `nvapi-`, `sk-or-v1-`, `gsk_`, `AIza`, Discord tokens) from runtime error logs, audit trails, and diagnostic buffers.
* **Hardened `/selfedit` Guardrails:**
  * Strictly locked to `BOT_OWNER_ID` + Discord `Administrator` permission.
  * Previews default to **ephemeral (private)** messages.
  * Programmatically blocks patches touching owner locks, secret encryption/decryption, key masking, `redactSecrets`, status auth, or `process.env`.
  * Blocks dangerous code patterns (`child_process`, `execSync`/`spawnSync`/`execFile`/`fork`, `eval`, `new Function`, `globalThis`, `process[...]`, and hardcoded API tokens).
  * Validates the entire patched file with Node's `vm.Script` before allowing a GitHub commit.
* **Privacy-First GitHub Issue Creation:** `/createissue` sanitizes Discord mentions and neutralizes GitHub `@mentions` so creating an issue never accidentally pings unrelated GitHub users.
* **Files Never to Commit:** `.env`, `bot-memory.db*`, `.bot-secret.salt`, `repo-cache/`, and `node_modules/` are all pre-excluded in `.gitignore`.

---

## 🌐 HTTP Health & Diagnostics Server

DevHelper runs a lightweight HTTP server on `PORT` (default `3000`) for uptime monitors (like UptimeRobot) and container health checks:
* **Public `GET /` or `HEAD /`:** Returns minimal, leak-free JSON (`{ ok, status, version, uptimeSeconds }`) with zero keys, IDs, or internal config exposed.
* **Authorized Diagnostics:** Supplying `STATUS_SECRET` via header (`Authorization: Bearer <secret>` or `X-Status-Secret: <secret>`) unlocks the full runtime diagnostic snapshot.

---

## ☁️ Deployment Tips (Wispbyte / VPS / Railway)

* **Memory Footprint:** Tuned for lightweight **512 MB RAM** containers (`MAX_CONCURRENT_JOBS = 2`, WAL SQLite, disk-cached repos).
* **Auto-Loading `.env`:** Automatically loads `.env` on boot using Node 24's `process.loadEnvFile` (with a forgiving fallback parser), working smoothly on panel hosts like Wispbyte as well as Linux/Windows servers.
* **Persistent Disk Recommended:** Keep `bot-memory.db`, `.bot-secret.salt`, `skills.md`, and `repo-cache/` on persistent storage so your memory, encrypted keys, and code cache survive restarts. Use `/backup` (or enable weekly auto-backups) for off-host snapshots.

---

## 📜 License & Attribution

Licensed under the **GNU Affero General Public License v3.0 (`AGPL-3.0-or-later`)** — see [LICENSE](LICENSE) for full terms.

If you host a modified version of DevHelper on a Discord server, AGPLv3 requires keeping copyright attribution and making your modified source code available under AGPLv3.

Built by **AGENT-M00N** (Discord: `agent_moon`) — [github.com/AGENT-M00N/devhelper-bot](https://github.com/AGENT-M00N/devhelper-bot)
