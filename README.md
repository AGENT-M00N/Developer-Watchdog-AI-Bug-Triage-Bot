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

## Headline Highlights

* **Zero-Infrastructure Single File:** Built on Node.js v24's native `node:sqlite` (WAL + FTS5) and `node:crypto` (AES-256-GCM) — deploy anywhere with `node index.js`.
* **Full Two-Way Discord ↔ GitHub Sync (`v12.25.0`):** ETag-cached `304` polling mirrors GitHub comments, labels, reopens, and closures into Discord, while staff can push Discord replies and close/reopen statuses back to GitHub with echo-loop prevention.
* **Code-Verified Bug Triage & Watchdogs:** Cross-checks reports, screenshots/PDFs, and Android logcats against locally cached 1-based line-numbered repo files and optional DeepWiki MCP to pinpoint root causes and draft starter fixes.
* **7-Provider AI Failover & Quota Guardrails:** Chains Gemini, Groq, Mistral, NVIDIA NIM, OpenRouter, SambaNova, Cerebras, and custom OpenAI-compatible endpoints with tiered fast/heavy routing, circuit breakers, and a configurable daily reserve.
* **Community Support Automation:** Anti-flood Auto-FAQ, auto-pinned Quick-Fix cards, sticky `Me too` / `Notify when fixed` / `Notify Devs` poll bars, 1-tap `#general` bug bundling, and duplicate thread merging.
* **Built-In Security & Self-Maintenance:** Secret leak auto-scanner, GitHub `#L` code previews, WAL-safe `/backup`, hot-reloadable `skills.md` playbooks, and owner-locked `/selfedit` with syntax validation and rollback.

---

## Complete Feature Breakdown (Expandable)

<details>
<summary><strong>🐞 AI Bug Triage, Code Verification & Intake Automation</strong></summary>

* **Code-Verified Summaries (`/bugsummary` & `/suggestionsummary`):** Reads full forum threads, attachments, screenshots/PDFs (via cached Gemini Vision), and locally synced 1-based line-numbered source files (+ optional DeepWiki MCP) to produce structured dev reports and starter fix snippets.
* **Auto-Pinned & Auto-Refreshing Summaries:** Automatically pins the summary card, links it from the sticky poll bar, and edits it in place when major new details or merged duplicate threads arrive.
* **Live Codebase Verification (`/verifybug` & `/auditbugs`):** Audits open bugs against live repo code, recent commit diffs, and GitHub releases to classify them as `FIXED_IN_CODE`, `FIXED_UNRELEASED`, `STILL_PRESENT`, or `NEEDS_RUNTIME_TEST`.
* **24/7 Code Patrol & Commit Review (`/codeaudit` + Watchdogs):** Runs on-demand or scheduled rotating bug hunts across core repo files and optional senior-dev code reviews on newly pushed commit diffs.
* **Zero-AI Android Logcat Pre-Parser & Crash Fingerprinting:** Distills noisy Android logcats down to crash traces + app frames before calling AI, and hashes stack traces to catch exact duplicate crashes with **0 AI tokens**.
* **Hybrid FTS5 + Two-Stage Duplicate & Regression Detection:** Combines local SQLite FTS5 retrieval + recent open catalogs with side-by-side full-body AI verification across both Discord threads and open GitHub issues, plus regression heads-ups against previously `FIXED` threads.
* **Optional Auto-Merge & Appeal Flow (`/merge` + `/config auto-merge`):** Merges duplicate threads into the canonical original thread (copying details/attachments, migrating votes & watchers, and combining both threads in `/bugsummary`), with a **🙋 This is a Different Bug** appeal button for reporters.
* **Developer-Style Bug Intake Assistant (`/assist`):** Politely asks reporters for missing repro details (in `auto` or `manual` mode), steps back automatically if a staff member replies, and triggers duplicate checks + auto-summaries once info is complete.
* **Stale Waiting-on-OP Nudges:** Optionally nudges silent OPs after 48 hours and flags abandoned threads to staff after 7 days.

</details>

<details>
<summary><strong>🔄 Two-Way GitHub Sync, CI Alerts & Release Tools</strong></summary>

* **GitHub → Discord Live Mirroring (`/issues link`):** ETag-cached polling (`0` quota on `304 Not Modified`) mirrors new GitHub comments, label updates, reopens, and closures into linked Discord threads — auto-tagging threads `FIXED`/`IMPLEMENTED` and pinging subscribed watchers.
* **Discord → GitHub Comment Push (`Apps → Push to GitHub Issue`):** Right-click any message in a linked thread to forward it (plus attachment links) as a formatted, `@mention`-sanitized GitHub comment, or enable `/config dev-tools discord_to_github_comments:True` to auto-push Staff/OP updates without echo loops.
* **Discord → GitHub Close / Reopen Sync:** When linked thread tags change to `FIXED` / `IMPLEMENTED` / `WON'T FIX` / `DECLINED` (or reopen), staff get a 1-tap **`✅ Close on GitHub`** / **`🔄 Reopen on GitHub`** confirmation card — or enable `discord_to_github_status` for automatic syncing.
* **Privacy-Safe Issue Drafting (`/createissue` + Auto-Draft):** Drafts GitHub issues with full-body previews and `@mention`/username stripping. Can also auto-draft a 1-tap issue card when an unlinked bug hits `3+` votes or `2+` merged duplicates (`auto_draft_github_issue`), plus a 1-tap **`Draft GitHub Issue`** button on Dev Alert embeds.
* **Semantic Commit-Diff Matching:** Matches newly pushed commits against open Discord threads without requiring thread IDs in commit messages, posting confirmation cards for staff approval.
* **GitHub Actions CI & Release Watchdogs:** Alerts your Dev Alert channel on failed/timed-out CI runs and re-pings subscribed watchers when a new GitHub release drops.
* **One-Command Release Changelog Drafter (`/changelog`):** Collects commits since the latest GitHub release (or last N days), groups them into Breaking Changes, Features, Bug Fixes, and Improvements, and provides **Edit** and **Publish** buttons.
* **GitHub `#L` Permalink Code Previews:** Auto-expands pasted GitHub file links with `#L14-L32` line ranges into syntax-highlighted code snippets with a one-tap **Dismiss** button.

</details>

<details>
<summary><strong>💬 Community Support, Sticky Polls, Auto-FAQ & Quick-Fixes</strong></summary>

* **Sticky Poll Bar (`/poll`):** Keeps `🙋 Me too` / `👍 Upvote`, `🔔 Notify when fixed`, and `📣 Notify Devs` buttons at the bottom of open threads with anti-spam quiet-chat pause, min-messages, and cooldown controls. Supports `bug`, `suggestion`, and `notify_only` presets (including Notify-Only on GitHub-linked `DUPLICATE` threads) and `/poll voters` inspection.
* **Dev Impact Alerts:** Automatically notifies your Dev Alert channel (with optional role ping) when a bug crosses configurable vote milestones (`dev_vote_threshold` and 2×/4×/8× multiples) or when staff click `📣 Notify Devs`.
* **Context-Aware `#general` Auto-FAQ (`/faq`):** Semantic AI FAQ matcher with per-channel and per-FAQ anti-flood cooldowns, silent replies, **Dismiss** buttons, and `/faq test` dry-runs.
* **Double-Verified `#general` Bug Offer & `/report`:** Pre-filters casual chatter and runs a Stage-2 AI open-issue check before offering a 1-tap **Turn into Bug Report** button (with 2.5-minute auto-cleanup and dismissal backoff). Users can also submit reports anytime via `/report`, or staff can bundle surrounding chat messages + media via **Apps → `Move to Bug Reports`**.
* **Auto-Pinned Quick-Fix Workarounds (`/quickfix`):** Matches known user-fixable issues (or lets staff right-click **Apps → `Pin as Quick Fix`**), pins the steps, and adds **✅ This Fixed It** / **❌ Didn't Work** self-resolving buttons. Also detects helpful community workarounds and prompts OPs to confirm & pin them.
* **OP Fixed & Community Reopen Sync:** Optionally auto-tags `FIXED` after verifying the OP's confirmation burst, and reopens `FIXED` threads back to `BUG` when multiple unique users report the issue is still happening.

</details>

<details>
<summary><strong>🗣️ Multilingual Natural-Language Commands, Q&A & Playbooks</strong></summary>

* **Multilingual `@Bot` Command Router (`/config nl-commands`):** Staff can ping `@DevHelper` in any language (English, Hinglish, Hindi, Spanish, etc.) to set tags, run summaries, verify bugs, claim/merge threads, link GitHub issues, pin quick-fixes, snooze the bot, or toggle safe settings — every mutating action requires **✅ Confirm & Run** and sensitive actions (keys, tokens, backups, repo deletes) are hard-blocked.
* **3-Lane Staff Q&A (`@Bot <question>`):** Automatically routes staff questions across `bot_self` (inspects live toggles, commands, runtime errors & own `index.js`), `code` (synced repo files), `project` (open threads, commits, releases, team moves, audit logs & quota), and `general` Q&A. Auto-creates `💬` follow-up threads outside forum posts.
* **Sandboxed OP Thread Helper:** Thread OPs can ping `@DevHelper` inside their own open thread for quick guidance (capped at 3 AI replies per thread, zero access to staff data/commands).
* **Hot-Reloadable `skills.md` Playbook (`/skills`):** Inject project-specific architecture rules, triage checklists, and gotchas into AI prompts with strict per-scope section filtering, live modal editing, file upload, and revision rollback.
* **Persistent Staff Memory & Team Mapping (`/memory` & `/team`):** Save server/project facts for Q&A and link Discord staff accounts to GitHub usernames so commits, digests, and alerts map cleanly.

</details>

<details>
<summary><strong>🛡️ Security, Staff Ops, Quotas & Owner Self-Edit</strong></summary>

* **Secret & Token Leak Auto-Scanner (`/config dev-tools`):** Automatically detects and deletes leaked Discord tokens, GitHub PATs, OpenAI/Anthropic/Gemini/Groq/NVIDIA/OpenRouter/AWS keys, and PEM private keys, DMs the user rotation steps, and logs the redacted incident to staff.
* **7-Provider AI Failover & `/quota` Dashboard:** Chains Gemini, Groq, Mistral, NVIDIA NIM, OpenRouter, SambaNova, Cerebras, plus custom OpenAI-compatible providers (`/config provider-add`), with pre-call RPM/TPM throttling, circuit breakers, and a background quota reserve so live staff commands stay responsive.
* **Live Encrypted Configuration (`/config` & `/forums`):** Add/rotate/test API keys via private AES-256-GCM modals, swap model slugs, manage repos, exclude/configure forums by app/type/importance, and run `/config doctor` to verify permissions and health.
* **Dev Ownership, Ranking & Zero-AI Digests (`/claim`, `/topbugs`, `/digest`, `/snooze`):** Claim cases to prevent dev collisions, rank open bugs by impact, generate 7-day staff digests (with optional weekly scheduling), and `/snooze` the bot in any thread/channel while diagnosing.
* **WAL-Safe Backups (`/backup`) & Legacy Protection:** Generates `VACUUM INTO` + `integrity_check` SQLite snapshots (auto-gzipped above 9.5 MB) with optional weekly scheduling. Threads created before bot install are automatically protected as read-only legacy tags.
* **Owner-Locked `/selfedit`:** Draft, syntax-validate (`vm.Script`), preview `.diff`, push to GitHub (auto-deploy), and roll back `index.js` directly from Discord — strictly locked to `BOT_OWNER_ID` + Administrator with hardcoded guards blocking edits to owner locks, secret decryption, key masking, redaction, and `process.env`.

</details>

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

## Command & Action Reference

<details>
<summary><strong>📜 All 32 Slash Commands & 5 Right-Click Message Apps (Click to Expand)</strong></summary>

### Bug Triage & Dev Analysis
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/bugsummary` | Staff | Full code-verified bug triage with local repo files + fix snippet (`[repo]`) |
| `/suggestionsummary` | Staff | Feature implementation plan, target files, and starter code (`[repo]`) |
| `/verifybug` | Staff | Verify if a bug is `FIXED_IN_CODE`, `FIXED_UNRELEASED`, or `STILL_PRESENT` (`[repo]`) |
| `/auditbugs` | Staff | Batch-verify 1–8 open forum bugs against live code & releases (`[limit]`) |
| `/codeaudit` | Staff | On-demand senior-dev bug hunt across synced repo files (`[query]`) |
| `/assist` | Staff / Admin | Dev-style bug intake assistant (`start`, `stop`, `status`, `mode`) |
| `/poll` | Staff / Admin | Manage sticky poll bars, presets, anti-spam timers & voters (`preset`, `disable`, `enable`, `voters`, `status`, `settings`) |
| `/claim` | Staff | Claim dev ownership of a thread, release it, or list active claims (`take`, `release`, `list`) |
| `/report` | Everyone | 1-step bug/suggestion submission with auto-title, tags & watcher signup (`description`, `[screenshot]`, `[app]`, `[type]`) |
| `/merge` | Staff | Merge duplicate threads, migrating details, media, votes & watchers (`original`, `[duplicate]`, `[lock_duplicate]`) |
| `/snooze` | Staff | Temporarily pause all automated bot replies in a thread or channel (`set`, `off`, `list`) |

### GitHub, Issues, Ranking & Reports
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/issues` | Staff | Search open GitHub issues or link/unlink threads for live mirroring (`list`, `link`, `unlink`) |
| `/createissue` | Staff | Draft & publish a privacy-sanitized GitHub issue with confirmation (`[repo]`, `[title]`, `[include_transcript]`) |
| `/changelog` | Staff | Draft, edit & publish a grouped release changelog from GitHub commits (`[repo]`, `[since_days]`, `[target_channel]`, `[use_ai]`) |
| `/topbugs` | Staff | Zero-AI ranking of open bugs by `Me too` votes, priority & age (`[app]`, `[limit]`, `[public]`) |
| `/digest` | Staff | Zero-AI staff digest: backlog, velocity, stale bugs & contributors (`[days]`, `[public]`) |
| `/syncrepos` | Staff | Refresh local code cache, commits, issues, releases, CI & forum DB |

### Playbook, FAQs, Memory & Team
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/faq` | Staff / Admin | Manage anti-flood Auto-FAQ entries & dry-run tests (`list`, `post`, `add`, `edit`, `toggle`, `remove`, `test`, `settings`, `reset`) |
| `/quickfix` | Staff / Admin | Manage & pin reusable Quick-Fix workaround cards (`list`, `post`, `add`, `edit`, `toggle`, `remove`, `settings`, `reset`) |
| `/skills` | Staff / Admin | Control, live-edit, upload & roll back `skills.md` (`enable`, `disable`, `status`, `view`, `edit`, `append`, `upload`, `history`, `rollback`, `reset`) |
| `/memory` | Staff | Teach & manage persistent staff knowledge notes (`add`, `list`, `remove`) |
| `/team` | Staff | Link Discord staff ↔ GitHub usernames & view recent team activity (`link`, `unlink`, `list`, `activity`) |
| `/logs` | Staff | Inspect SQLite audit logs (`[category]`, `[limit]`) |

### Admin, Config, Security & Health
| Command | Permission | Description |
| :--- | :--- | :--- |
| `/config` | Admin / Staff | Live-manage encrypted API keys, custom providers, models, repos, tags, channels, toggles (`dev-tools`, `nl-commands`, `auto-merge`) & `doctor` |
| `/forums` | Admin / Staff | Exclude/include channels or configure forum app, type, importance & notes (`exclude`, `include`, `set`, `unset`, `list`) |
| `/selfedit` | Owner Only | Owner-locked AI/manual patching, `.diff` preview, GitHub push & rollback (`edit`, `apply`, `rollback`, `history`, `setup`, `status`) |
| `/backup` | Admin | Export a verified WAL-safe SQLite snapshot (+ salt & `skills.md`) (`[include_salt]`, `[post_to_log]`) |
| `/quota` | Staff | Live API rate-limit headroom, daily usage & cooldown status (`[refresh]`) |
| `/status` | Staff | Interactive ON/OFF dashboard of every feature, command, AI & library (`[section]`, `[public]`) |
| `/cancel` | Staff | Immediately abort running summaries, audits, or `@mention` Q&As (`[all]`) |
| `/ping` | Everyone | Bot latency, active AI chain, RAM & SQLite health check |
| `/help` | Everyone | Interactive command directory & per-command guide (`[command]`, `[public]`) |

### Right-Click Message Apps (Context Menus)
| Action | Permission | Description |
| :--- | :--- | :--- |
| **Apps → `Run Bug Summary`** | Staff | Run `/bugsummary` or `/suggestionsummary` on the current thread |
| **Apps → `Move to Bug Reports`** | Staff | Bundle a user's surrounding chat messages & media into `#bug-reports` |
| **Apps → `Pin as Quick Fix`** | Staff | Turn any helpful message into a pinned Quick-Fix card with save-to-library |
| **Apps → `Mark Thread Fixed`** | Staff | Post a 1-tap `FIXED` / `IMPLEMENTED` confirmation card with watcher pings |
| **Apps → `Push to GitHub Issue`** | Staff | Forward any message in a linked thread as a formatted GitHub comment |

</details>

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