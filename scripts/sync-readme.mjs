import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

function git(args, allowFail = true) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      maxBuffer: 30 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (err) {
    if (!allowFail) throw err;
    return '';
  }
}

const indexSrc = fs.readFileSync('index.js', 'utf8');
let readme = fs.readFileSync('README.md', 'utf8');

const verMatch = indexSrc.match(/const\s+BOT_VERSION\s*=\s*['"]([^'"]+)['"]/);
const version = verMatch ? verMatch[1] : '0.0.0';
const currentTag = `v${version}`;

// 1. Parse all slash commands & right-click context menu apps straight from index.js
const slashRegex = /new SlashCommandBuilder\(\)\s*\.setName\('([^']+)'\)\s*\.setDescription\('((?:\\.|[^'\\])*)'\)/g;
const slashCmds = [];
let m;
while ((m = slashRegex.exec(indexSrc)) !== null) {
  slashCmds.push({ name: m[1], desc: m[2].replace(/\\'/g, "'") });
}

const ctxRegex = /new ContextMenuCommandBuilder\(\)\s*\.setName\('([^']+)'\)/g;
const ctxCmds = [];
while ((m = ctxRegex.exec(indexSrc)) !== null) {
  ctxCmds.push(m[1]);
}

// 2. Parse all Dashboard boolean toggles from DASHBOARD_BOOL_SETTINGS
const toggles = [];
const toggleBlockMatch = indexSrc.match(/const\s+DASHBOARD_BOOL_SETTINGS\s*=\s*\{([\s\S]*?)\};/);
if (toggleBlockMatch) {
  const tRe = /^\s*([a-z0-9_]+):\s*\{\s*dbKey:\s*'([^']+)'/gm;
  while ((m = tRe.exec(toggleBlockMatch[1])) !== null) {
    toggles.push({ key: m[1], dbKey: m[2] });
  }
}

function replaceBlock(text, marker, content) {
  const start = `<!-- AUTO:${marker}:START -->`;
  const end = `<!-- AUTO:${marker}:END -->`;
  const sIdx = text.indexOf(start);
  const eIdx = text.indexOf(end);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) {
    console.warn(`[WARN] README.md is missing marker block: ${start} ... ${end}`);
    return text;
  }
  return text.slice(0, sIdx + start.length) + '\n' + content.trim() + '\n' + text.slice(eIdx);
}

function getBlock(text, marker) {
  const start = `<!-- AUTO:${marker}:START -->`;
  const end = `<!-- AUTO:${marker}:END -->`;
  const sIdx = text.indexOf(start);
  const eIdx = text.indexOf(end);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return '';
  return text.slice(sIdx + start.length, eIdx).trim();
}

function extractChangelogSection(changelogText, ver) {
  const esc = ver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|\\n)(## v${esc} \\([^\\n]*\\)\\n[\\s\\S]*?)(?=\\n## v\\d+\\.|$)`);
  const match = changelogText.match(re);
  return match ? match[2].trim() : '';
}

function upsertChangelogSection(changelogText, ver, entry) {
  const esc = ver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|\\n)## v${esc} \\([^\\n]*\\)\\n[\\s\\S]*?(?=\\n## v\\d+\\.|$)`);
  if (re.test(changelogText)) {
    return changelogText.replace(re, (_, lead) => `${lead}${entry.trimEnd()}\n`);
  }
  const headerEnd = changelogText.indexOf('\n\n');
  return headerEnd !== -1
    ? changelogText.slice(0, headerEnd + 2) + entry + changelogText.slice(headerEnd + 2)
    : changelogText.trimEnd() + '\n\n' + entry;
}

function looksTruncatedNotes(text) {
  const clean = String(text || '').trim();
  if (!clean) return true;
  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^#{1,4}\s+/.test(l));
  if (lines.length === 0) return true;
  const lastLine = lines[lines.length - 1];
  // Reject only genuinely cut-off lines (dangling punctuation/connectors or unclosed backticks)
  if (/[,:;\-—(]$|\b(?:and|or|to|with|for|the|a|an|of|in|on|by|from|that|which)$/i.test(lastLine)) return true;
  const backticks = (clean.match(/`/g) || []).length;
  if (backticks % 2 !== 0) return true;
  return false;
}

// Build Markdown tables
const cmdRows = [
  `**${slashCmds.length} Slash Commands** & **${ctxCmds.length} Right-Click Message Apps** *(auto-synced from \`index.js\`)*:`,
  '',
  '| Command | Description |',
  '| :--- | :--- |',
  ...slashCmds.map((c) => `| \`/${c.name}\` | ${c.desc.replace(/\|/g, '&#124;')} |`),
  '',
  `**Right-Click Message Apps:** ${ctxCmds.map((c) => `\`Apps → ${c}\``).join(' • ')}`,
].join('\n');

const toggleRows = [
  `**${toggles.length} Live Feature Toggles** *(manageable in \`/dashboard open\`, \`/config\`, or \`@Bot\`)*:`,
  '',
  toggles.map((t) => `\`${t.key}\``).join(' • '),
].join('\n');

// Auto-repair broken SQLite WAL + FTS5 badge using Shields.io static/v1 query params (immune to '+' / '()' path bugs)
const fixedSqliteBadge =
  '![SQLite WAL + FTS5](https://img.shields.io/static/v1?label=SQLite&message=WAL%20%2B%20FTS5&color=003B57&logo=sqlite&logoColor=white)';
readme = readme.replace(
  /!\[SQLite WAL \+ FTS5\]\([^)\n]+\)(?:-003B57\?logo=sqlite&logoColor=white\))?/g,
  fixedSqliteBadge
);

readme = replaceBlock(readme, 'VERSION', `# DevHelper (\`v${version}\`)`);
readme = replaceBlock(readme, 'COMMANDS', cmdRows);
readme = replaceBlock(readme, 'TOGGLES', toggleRows);

// 3. Find previous release reference reliably (prefer latest prior git tag -> fallback to HEAD~1)
const allTags = git(['tag', '--sort=-v:refname'])
  .split(/\r?\n/)
  .map((t) => t.trim())
  .filter((t) => /^v?\d+\.\d+/.test(t));

const prevTag = allTags.find((t) => t !== currentTag && t !== version) || '';
let prevRef = prevTag;
let prevVersion = prevTag ? prevTag.replace(/^v/, '') : '';

if (!prevRef) {
  const headParent = git(['rev-parse', '--verify', 'HEAD~1']);
  if (headParent) {
    prevRef = 'HEAD~1';
    const prevIndex = git(['show', 'HEAD~1:index.js']);
    const pm = prevIndex.match(/const\s+BOT_VERSION\s*=\s*['"]([^'"]+)['"]/);
    prevVersion = pm ? pm[1] : '';
  }
} else {
  const prevIndex = git(['show', `${prevRef}:index.js`]);
  const pm = prevIndex.match(/const\s+BOT_VERSION\s*=\s*['"]([^'"]+)['"]/);
  if (pm) prevVersion = pm[1];
}

const existingChangelog = fs.existsSync('CHANGELOG.md')
  ? fs.readFileSync('CHANGELOG.md', 'utf8')
  : '# Changelog\n\nAll notable releases of **DevHelper** are documented here.\n\n';
const latestChangesBlock = getBlock(readme, 'LATEST_CHANGES');
const existingVersionSection = extractChangelogSection(existingChangelog, version);

const forceRegen =
  process.argv.includes('--force') ||
  /^(1|true|yes)$/i.test(String(process.env.FORCE_REGEN_NOTES || '').trim());
const changelogMissingVersion = !existingVersionSection;
const readmeMissingVersion = !latestChangesBlock.includes(`v${version}`);
const existingNotesTruncated = Boolean(
  (existingVersionSection && looksTruncatedNotes(existingVersionSection)) ||
    (latestChangesBlock && latestChangesBlock.includes(`v${version}`) && looksTruncatedNotes(latestChangesBlock))
);
const versionBumped = Boolean(prevVersion && prevVersion !== version);
const needsReleaseNotes = forceRegen || changelogMissingVersion || readmeMissingVersion || existingNotesTruncated;

console.log(
  `[SYNC] Current: v${version} | Prev ref: ${prevRef || '(none — check fetch-depth: 0)'} (v${prevVersion || '?'}) | ` +
    `versionBumped=${versionBumped}, changelogMissing=${changelogMissingVersion}, readmeMissing=${readmeMissingVersion}, ` +
    `truncated=${existingNotesTruncated}, force=${forceRegen}`
);

/**
 * Distribute diff budget fairly across ALL hunks in index.js (instead of slicing only the top),
 * plus prepend a complete Hunk Map so every modified function/block is visible even on huge releases.
 */
function buildBalancedCodeDiff(rawDiff, maxChars = 28000) {
  const text = String(rawDiff || '').trim();
  if (!text) return '';

  const lines = text.split('\n');
  const hunks = [];
  let cur = null;

  for (const line of lines) {
    if (line.startsWith('diff --git ') || line.startsWith('index ') || line.startsWith('+++ ') || line.startsWith('--- ')) {
      continue;
    }
    if (line.startsWith('@@ ')) {
      if (cur) hunks.push(cur);
      cur = { header: line, body: [] };
      continue;
    }
    if (cur) {
      // Skip noise-only BOT_VERSION bump lines unless that's the only change
      if (/^[+-]\s*const\s+BOT_VERSION\s*=/.test(line)) {
        cur.hasVersionBump = true;
      }
      if (line.startsWith('+') || line.startsWith('-')) {
        cur.body.push(line);
      }
    }
  }
  if (cur) hunks.push(cur);

  // Drop pure BOT_VERSION-only hunk when other real code hunks exist
  const substantiveHunks = hunks.filter((h) => !(h.hasVersionBump && h.body.length <= 2));
  const activeHunks = substantiveHunks.length > 0 ? substantiveHunks : hunks;
  if (activeHunks.length === 0) return '';

  // Build compact overview of ALL hunks across the entire file
  const hunkOverviewLines = activeHunks.map((h, idx) => {
    const added = h.body.filter((l) => l.startsWith('+')).length;
    const removed = h.body.filter((l) => l.startsWith('-')).length;
    const fnDecl = h.body.find((l) => /^\+\s*(?:async\s+)?function\s+[A-Za-z0-9_]+|^\+\s*const\s+[A-Z0-9_]{4,}\s*=/.test(l));
    const hint = fnDecl ? ` | ${fnDecl.slice(1).trim().slice(0, 80)}` : '';
    return `${idx + 1}. ${h.header} (+${added}/-${removed})${hint}`;
  });
  const overviewBlock = `=== ALL MODIFIED HUNKS (${activeHunks.length} total across index.js) ===\n${hunkOverviewLines.join('\n')}\n\n`;

  const remainingBudget = Math.max(4000, maxChars - overviewBlock.length);
  const perHunkFloor = Math.max(450, Math.floor(remainingBudget / activeHunks.length));

  // Two-pass allocation: short hunks take what they need; unused budget redistributes to larger hunks
  const renderedHunks = activeHunks.map((h) => `${h.header}\n${h.body.join('\n')}`);
  const totalNeeded = renderedHunks.reduce((acc, s) => acc + s.length + 2, 0);
  if (totalNeeded <= remainingBudget) {
    return overviewBlock + renderedHunks.join('\n\n');
  }

  let leftover = remainingBudget;
  const smallDone = new Set();
  for (let i = 0; i < renderedHunks.length; i++) {
    if (renderedHunks[i].length + 2 <= perHunkFloor) {
      leftover -= renderedHunks[i].length + 2;
      smallDone.add(i);
    }
  }
  const bigCount = Math.max(1, renderedHunks.length - smallDone.size);
  const bigCap = Math.max(perHunkFloor, Math.floor(leftover / bigCount));

  const packed = renderedHunks.map((chunk, i) => {
    if (smallDone.has(i) || chunk.length <= bigCap) return chunk;
    const headLen = Math.floor(bigCap * 0.7);
    const tailLen = Math.max(120, bigCap - headLen - 45);
    return (
      chunk.slice(0, headLen).trimEnd() +
      `\n... [${chunk.length - headLen - tailLen} chars trimmed in hunk ${i + 1}] ...\n` +
      chunk.slice(-tailLen).trimStart()
    );
  });

  return (overviewBlock + packed.join('\n\n')).slice(0, maxChars);
}

function buildZeroAiFallbackNotes(fromVer, toVer, diff, commitLines) {
  const bullets = [];
  const addedToggles = [];
  const addedRoutes = [];
  const addedFns = [];
  for (const line of String(diff || '').split('\n')) {
    const tMatch = line.match(/^\+\s*\['([a-z0-9_]+)',\s*'([^']+)',\s*'([^']+)'\]/i);
    if (tMatch && !addedToggles.some((x) => x.key === tMatch[1])) {
      addedToggles.push({ key: tMatch[1], title: tMatch[2], desc: tMatch[3] });
    }
    const rMatch = line.match(/^\+.*pathname\s*===\s*'(\/(?:hooks|api\/dashboard|solved|mcp)[^']*)'/);
    if (rMatch && !addedRoutes.includes(rMatch[1])) addedRoutes.push(rMatch[1]);
    const fnMatch = line.match(/^\+\s*(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(/);
    if (fnMatch && !addedFns.includes(fnMatch[1])) addedFns.push(fnMatch[1]);
  }
  const meaningfulCommits = (commitLines || []).filter(
    (c) => c && !/^Last Sync:|^chore\(seo\)|^docs: auto-sync|^Merge /i.test(c)
  );
  if (meaningfulCommits.length > 0) {
    for (const c of meaningfulCommits.slice(0, 6)) {
      bullets.push(`- ${c}`);
    }
  }
  for (const t of addedToggles.slice(0, 6)) {
    bullets.push(`- **${t.title}:** ${t.desc}.`);
  }
  if (addedRoutes.length > 0) {
    bullets.push(`- **New HTTP / Dashboard Endpoints:** ${addedRoutes.slice(0, 6).map((r) => `\`${r}\``).join(', ')}.`);
  }
  if (bullets.length === 0) {
    bullets.push(`- Updated \`index.js\` to **v${toVer}**${fromVer ? ` (from v${fromVer})` : ''}.`);
    if (addedFns.length > 0) {
      bullets.push(`- Updated internal handlers: ${addedFns.slice(0, 6).map((f) => `\`${f}()\``).join(', ')}.`);
    }
  }
  bullets.push(
    `- Now tracking **${slashCmds.length}** slash commands, **${ctxCmds.length}** message apps, and **${toggles.length}** live toggles.`
  );
  return bullets.join('\n');
}

function sanitizeAiNotesOutput(rawText) {
  let out = String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:markdown|md)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .replace(/^#{1,3}\s+What's New[^\n]*\n+/i, '')
    .trim();

  // Remove filler "Bot Version Bump" bullet if there are other substantive bullets
  const lines = out.split(/\r?\n/);
  const filtered = lines.filter(
    (line) => !/^[-*]\s+\*\*(?:Bot\s+)?Version\s+(?:Bump|Update):\*\*/i.test(line.trim())
  );
  if (filtered.some((l) => /^[-*]\s+/.test(l.trim()))) {
    out = filtered.join('\n').trim();
  }
  return out;
}

function buildReleasePrompt(fromVer, toVer, compactDiff, commitLines) {
  const commitContext =
    commitLines && commitLines.length
      ? `Commit messages since v${fromVer || 'prev'}:\n${commitLines.slice(0, 12).map((c) => `- ${c}`).join('\n')}\n\n`
      : '';

  return (
    `Summarize ALL meaningful user-facing, security, and developer-facing changes in the DevHelper Discord bot between v${fromVer || 'prev'} and v${toVer} from this balanced git diff.\n` +
    `Write 4-10 concise, complete Markdown bullet points (each starting with "- **Feature/Fix Name:** ...").\n` +
    `Rules:\n` +
    `- Cover EVERY distinct feature, security hardening, and bug fix across ALL modified hunks — do not stop after the first couple of hunks.\n` +
    `- Do NOT write a bullet about bumping BOT_VERSION unless literally nothing else changed.\n` +
    `- Only mention changes actually visible in the diff below. Never invent features.\n` +
    `- Finish every bullet as a complete sentence with proper punctuation. Never cut off mid-sentence.\n` +
    `- Do NOT include a top-level heading or version title (output ONLY the bullet list).\n\n` +
    commitContext +
    compactDiff
  );
}

async function generateAiReleaseNotes(fromVer, toVer, diff, commitLines) {
  const geminiDiff = buildBalancedCodeDiff(diff, 28000);
  const compactDiff = buildBalancedCodeDiff(diff, 9000);
  if (!geminiDiff.trim()) {
    console.warn('[AI NOTES] Empty index.js diff — skipping AI release note generation.');
    return '';
  }

  const geminiPrompt = buildReleasePrompt(fromVer, toVer, geminiDiff, commitLines);
  const compactPrompt = buildReleasePrompt(fromVer, toVer, compactDiff, commitLines);

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey) {
    const gemModels = [
      (process.env.GEMINI_MODEL || '').trim(),
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
    ].filter((x, i, arr) => x && arr.indexOf(x) === i);

    for (const model of gemModels) {
      try {
        const generationConfig = {
          temperature: 0.2,
          maxOutputTokens: 4096,
        };
        if (/gemini-2\.5/i.test(model)) {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
        }
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: geminiPrompt }] }],
              generationConfig,
            }),
            signal: AbortSignal.timeout(35000),
          }
        );
        if (res.ok) {
          const j = await res.json();
          const cand = j?.candidates?.[0];
          const finishReason = String(cand?.finishReason || '');
          const parts = Array.isArray(cand?.content?.parts) ? cand.content.parts : [];
          const rawOut = parts
            .filter((p) => p && !p.thought && typeof p.text === 'string')
            .map((p) => p.text)
            .join('\n')
            .trim();
          const out = sanitizeAiNotesOutput(rawOut);
          if (finishReason === 'MAX_TOKENS' || looksTruncatedNotes(out)) {
            console.warn(`[AI NOTES WARN] Gemini ${model} returned truncated output (finishReason=${finishReason}) — trying next model.`);
            continue;
          }
          if (out) {
            console.log(`[AI NOTES OK] Generated complete release notes via Gemini (${model}, ${out.length} chars)`);
            return out;
          }
        } else {
          const errTxt = (await res.text().catch(() => '')).slice(0, 200);
          console.warn(`[AI NOTES WARN] Gemini ${model} HTTP ${res.status}: ${errTxt}`);
        }
      } catch (err) {
        console.warn(`[AI NOTES WARN] Gemini ${model} error: ${err.message}`);
      }
    }
  }

  const openaiProviders = [
    {
      name: 'Groq',
      key: (process.env.GROQ_API_KEY || '').trim(),
      url: 'https://api.groq.com/openai/v1/chat/completions',
      models: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'],
      prompt: compactPrompt,
      maxTokens: 1400,
    },
    {
      name: 'OpenRouter',
      key: (process.env.OPENROUTER_API_KEY || '').trim(),
      url: 'https://openrouter.ai/api/v1/chat/completions',
      models: ['openrouter/free', 'google/gemma-4-26b-a4b-it:free'],
      prompt: compactPrompt,
      maxTokens: 1600,
    },
    {
      name: 'NVIDIA',
      key: (process.env.NVIDIA_API_KEY || '').trim(),
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      models: ['minimaxai/minimax-m3.1-flash', 'nvidia/nemotron-3.5-lightning-30b-a3b'],
      prompt: geminiPrompt,
      maxTokens: 2048,
    },
    {
      name: 'Mistral',
      key: (process.env.MISTRAL_API_KEY || '').trim(),
      url: 'https://api.mistral.ai/v1/chat/completions',
      models: ['mistral-small-latest', 'mistral-large-latest'],
      prompt: geminiPrompt,
      maxTokens: 2048,
    },
  ].filter((p) => p.key);

  for (const prov of openaiProviders) {
    for (const model of prov.models) {
      try {
        const res = await fetch(prov.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${prov.key}` },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: prov.maxTokens,
            messages: [{ role: 'user', content: prov.prompt }],
          }),
          signal: AbortSignal.timeout(30000),
        });
        if (res.ok) {
          const j = await res.json();
          const choice = j?.choices?.[0];
          const finishReason = String(choice?.finish_reason || '');
          const out = sanitizeAiNotesOutput(choice?.message?.content || '');
          if (finishReason === 'length' || looksTruncatedNotes(out)) {
            console.warn(`[AI NOTES WARN] ${prov.name} ${model} returned truncated output (finish_reason=${finishReason}) — trying next model.`);
            continue;
          }
          if (out) {
            console.log(`[AI NOTES OK] Generated complete release notes via ${prov.name} (${model}, ${out.length} chars)`);
            return out;
          }
        } else {
          const errTxt = (await res.text().catch(() => '')).slice(0, 200);
          console.warn(`[AI NOTES WARN] ${prov.name} ${model} HTTP ${res.status}: ${errTxt}`);
        }
      } catch (err) {
        console.warn(`[AI NOTES WARN] ${prov.name} ${model} error: ${err.message}`);
      }
    }
  }

  if (!geminiKey && openaiProviders.length === 0) {
    console.warn('[AI NOTES INFO] No AI API key secret (GEMINI_API_KEY / GROQ_API_KEY / OPENROUTER_API_KEY / NVIDIA_API_KEY / MISTRAL_API_KEY) is passed to GitHub Actions — using structured diff fallback.');
  }
  return '';
}

if (needsReleaseNotes) {
  const diffText = prevRef ? git(['diff', '-U1', prevRef, 'HEAD', '--', 'index.js']) : '';
  const commitLines = (
    prevRef ? git(['log', `${prevRef}..HEAD`, '--pretty=%s']) : git(['log', '-5', '--pretty=%s'])
  )
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  let notes = await generateAiReleaseNotes(prevVersion, version, diffText, commitLines);
  if (!notes) {
    notes = buildZeroAiFallbackNotes(prevVersion, version, diffText, commitLines);
  }

  notes = sanitizeAiNotesOutput(notes);

  const today = new Date().toISOString().slice(0, 10);
  const latestSection = `### What's New in \`v${version}\` (${today})\n\n${notes}`;
  readme = replaceBlock(readme, 'LATEST_CHANGES', latestSection);

  // Upsert CHANGELOG.md cleanly (replaces truncated/forced entry in place instead of duplicating!)
  if (changelogMissingVersion || existingNotesTruncated || forceRegen) {
    const entry = `## v${version} (${today})\n\n${notes}\n\n`;
    const updatedChangelog = upsertChangelogSection(existingChangelog, version, entry);
    fs.writeFileSync('CHANGELOG.md', updatedChangelog, 'utf8');
  }

  const repoSlug = (process.env.GITHUB_REPOSITORY || '').trim();
  const compareLine =
    repoSlug && prevTag
      ? `\n\n**Full Changelog:** https://github.com/${repoSlug}/compare/${prevTag}...${currentTag}\n`
      : '\n';

  fs.writeFileSync('.release-notes.tmp.md', `## What's New in \`v${version}\`\n\n${notes}${compareLine}`, 'utf8');
  console.log(`Updated README.md, CHANGELOG.md & .release-notes.tmp.md for v${version} (from ${prevRef || 'initial'})`);
} else {
  console.log(`Synced README.md markers for v${version} (${slashCmds.length} commands, ${toggles.length} toggles)`);
}

fs.writeFileSync('README.md', readme, 'utf8');
