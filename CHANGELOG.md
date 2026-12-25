# Changelog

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
