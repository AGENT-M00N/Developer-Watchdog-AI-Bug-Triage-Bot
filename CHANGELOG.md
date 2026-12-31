# Changelog

## v12.32.1 (2026-12-31)

- **GitHub Repository Validation & Path
 Encoding:** Added rigorous repository name validation and path encoding via `resolveTrackedRepo` and `encodeGithubRepoPath` to prevent tainted input across GitHub API calls, issue mirroring, release polling, pull request triage, and webhook handlers.
- **Robust HTML-to-Plain-Text Parsing & Entity Decoding:** Replaced fragile regex HTML filters with a robust state-machine HTML tokenizer and a single-pass basic entity decoder (`decodeBasicHtmlEntitiesSinglePass`) inside `stripHtmlToPlainText` to improve reliability and prevent ReDoS vulnerabilities.
- **Pinned-IP Public Document Fetching:** Introduced `fetchPublicDocWithPinnedIp` to resolve and pin IP addresses when validating and fetching external documentation URLs, hardening against server-side request forgery (SSRF).
- **External Document Sync Refactoring:** Split external document syncing into dedicated URL initialization and ID-based fetching/syncing methods (`syncExternalDocUrl` and `syncExternalDocById`), improving error handling and database record maintenance.
- **External Doc URL Security Restrictions:** Strengthened `validatePublicDocUrl` to strictly require HTTPS, forbid embedded credentials or non-standard ports, and block private, local, or raw IP hostnames.
- **HTML Comment Stripping Utility:** Implemented a dedicated `stripHtmlComments` helper function to safely clean up HTML comments in GitHub discussion comments and related text processing.
- **Webhook Sanitization & Tracking:** Enhanced `handleGithubWebhookRequest` to sanitize tracked repository names using `resolveTrackedRepo` and properly validate event payloads against allowlisted repositories.

## v12.32.0 (2026-12-31)

- Updated `index.js` to **v12.32.0** (from v12.31.2).
- Added / refactored core helpers: `renderPlaygroundTab()`, `runPlaygroundTest()`, `dismissCoverageGap()`, `promoteCoverageGap()`, `renderIntegrationsTab()`, `addExternalDoc()`, `syncExternalDoc()`, `deleteExternalDoc()`.
- Now tracking **35** slash commands, **5** message apps, and **41** live toggles.

## v12.30.1 (2026-12-30)

- **Bot Version Bump:** Updated the internal `BOT_VERSION` constant from `12.30.0` to `12.30.1`.
- **Pre-Send Privacy Auditor:** Added a robust `guardPublicAiOutput` routine and privacy prompt to sanitize

## v12.30.0 (2026-12-30)

- **Version Update:** Bumped the bot version string from `v12.29.1` to `v12.30.0`.
- **Database Schema & Tables:** Added support for new SQLite tables (`dev_updates`, `staff_macros`, `ticket_panels`, `tickets`, and `release_retests`) alongside new quota limit tracking columns.
- **Support & Ticket System Configuration:** Added new runtime configuration options for ticket HTML transcripts, automated update responders, support hours management with custom away notices, and public board functionality.
- **Enhanced Channel Permissions & Overrides:** Introduced explicit channel inclusions (`includedChannelsByGuild`), private developer channels, and public update channels with protection checks against category purging.
- **Rate Limit & Quota Adjustments:** Updated rate limit handling for Groq Free limits and dynamic request capacity checks from live provider headers.

## v12.29.1 (2026-12-28)

- **Bot Version Bump:** Updated the internal `BOT_VERSION` constant in `index.js` from `12.29.0` to `12.29.1`.
- **Bug System Prompt Refinement:** Fixed an unescaped single quote in the third triage step of the system prompt (`won\'t fix` instead of `won't fix`).

## v12.29.0 (2026-12-27)

- **Version Update:** Updated `BOT_VERSION` from `12.28.0` to `12.29.0`.
- **Bug Similarity Filtering:** Added strict validation for Discord snowflake IDs (`DISCORD_SNOWFLAKE_RE` and `isValidThreadRowForSimilarity`) when searching for open and past bug threads.
- **Similarity Thresholds:** Enforced a minimum similarity score of `42` for candidate bug reports across open threads, open GitHub issues, past resolved threads, and closed GitHub issues.
- **AI-Refined Bug Matches:** Added a new helper function (`refineSimilarAndPastBugsWithAi`) to filter candidate similar and past bug reports using AI, ensuring only genuinely related issues sharing the same subsystem or root cause are kept.
- **Enhanced Triage Instructions:** Updated the bug system prompt to mandate three concrete triage steps when local source code files do not match the reported issue.

## v12.28.0 (2026-12-27)

- **Bug & Issue Similarity Search:** Added advanced database searching capabilities (`dbSearchClosedGithubIssues` and `findSimilarAndPastBugs`) to match current queries with past closed GitHub issues and similar open or resolved Discord threads.
- **Improved Quota Dashboard Status:** Added an `🟠 Outage/Timeout` badge and specific filtering in quota tracking to prevent temporary network/timeout outages on a single congested provider from falsely depressing healthy background reserve metrics.
- **Enhanced AI Context & Speaker Roles:** Updated AI prompts to include speaker role tags (`[OP]`, `[DEV]`, `[MOD/ADMIN]`, `[MEMBER]`) and reply links, along with strict chronological rules to prioritize latest thread clarifications.
- **Stricter AI File Relevance & Multi-Issue Guidelines:** Added guidelines for AI analysis instructing it to cleanly separate multi-issue threads and strictly forbid citing unverified file paths or method names unless confirmed by local numbered code lines.
- **Adjusted Failure Cooldown Timers:** Increased HTTP rate limit (HTTP 429) cooldowns from 90 seconds to 5 minutes, and general HTTP timeout/error cooldowns from 3 minutes to 10 minutes.
- **Removed Deprecated Models:** Cleaned up default model lists by removing references to `openai/gpt-oss-20b` and `gpt-oss-20b`.
- **Bot Version Bump:** Updated internal `BOT_VERSION` constant from `12.27.0` to `12.28.0`.

All notable releases of **DevHelper** are documented here.

## v12.27.0 (2026-12-25)

- **Built-In Dark-Mode Web Control Dashboard (`/dashboard`):** Zero-dependency HTTP dashboard with 15-minute single-use magic login links, 7 live tabs, and pickers for **Primary Bug & Suggestions Forums**, **Monitored Chat Channels**, **Excluded Channels/Forums**, **Bug Ticket Category & Keywords**, **Alert/Confirm/Log Channels**, and **Dev Ping Role**.
- **Ticket-as-Bug-Report Tracking (`ticket_bug_tracking`):** Servers using ticket bots can track bug-report text channels under a chosen category and/or channel-name keywords (e.g. `bug-, ticket-bug`) — unlocking `/bugsummary`, `/verifybug`, `/createissue`, `/assist`, and Dashboard visibility right inside tickets.
- **Zero-AI Chat Pre-Filter + Per-Channel Counters (`general_ai_prefilter`, default `ON`):** Skips casual small talk before calling AI in monitored chat channels and tracks live per-channel AI-passed, AI-skipped, FAQ-hit, and bug-offer stats in the Dashboard.
- **Security Hardening:** Strictly locks `/selfedit` and `/backup` to `.env` `BOT_OWNER_ID` (removes first-Admin claim loophole, defaults `/backup include_salt` to `False`), adds optional `ALLOWED_GUILD_IDS`, makes `STATUS_SECRET` header-only, auto-generates a `0o600` `.bot-secret.key` if `BOT_SECRET_KEY` is unset, and blocks prompt-injected AI Quick-Fix auto-pins behind staff 1-tap approval (`ai_custom_quickfix` default `OFF`).
- **Performance & Scale Upgrades:** Two-pass low-RAM `searchLocalRepos`, capacity-weighted `/quota` headroom math, transactional SQLite writes, weekly `db_retention_days` log/cache cleanup (default `60` days, `0` = forever), `25s` `/assist` debounce, and a reserved manual job slot so background refreshes never block `/bugsummary`.

## v12.26.0 (2026-12-23)

- Added the zero-dependency built-in dark-mode Web Control Dashboard (`/dashboard open`, `/dashboard url`, `/dashboard sessions`) with single-use 15-minute magic login links and 7 interactive tabs.

## v12.25.0 (2026-12-22)

- Added full bidirectional Discord ↔ GitHub sync (`Apps → Push to GitHub Issue`, opt-in comment and close/reopen auto-sync, and 1-tap staff close/reopen confirmation cards).
