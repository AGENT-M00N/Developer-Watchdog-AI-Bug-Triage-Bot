import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

function git(args, allowFail = true) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024,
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

const changelogMissingVersion = !existingChangelog.includes(`## v${version} (`);
const readmeMissingVersion = !latestChangesBlock.includes(`v${version}`);
const versionBumped = Boolean(prevVersion && prevVersion !== version);
const needsReleaseNotes = changelogMissingVersion || readmeMissingVersion;

console.log(
  `[SYNC] Current: v${version} | Prev ref: ${prevRef || '(none — check fetch-depth: 0)'} (v${prevVersion || '?'}) | ` +
    `versionBumped=${versionBumped}, changelogMissing=${changelogMissingVersion}, readmeMissing=${readmeMissingVersion}`
);

function buildCompactCodeDiff(rawDiff, maxChars = 16000) {
  const text = String(rawDiff || '').trim();
  if (!text) return '';
  if (text.length <= maxChars) return text;
  // Prioritize hunk headers and added/removed lines so changes deep in index.js are still captured
  const lines = text.split('\n');
  const picked = [];
  let len = 0;
  for (const line of lines) {
    if (line.startsWith('@@ ') || line.startsWith('+') || line.startsWith('-')) {
      if (line.startsWith('+++') || line.startsWith('---')) continue;
      if (len + line.length + 1 > maxChars) break;
      picked.push(line);
      len += line.length + 1;
    }
  }
  return picked.join('\n');
}

function buildZeroAiFallbackNotes(fromVer, toVer, diff, commitLines) {
  const bullets = [];
  const addedFns = [];
  for (const line of String(diff || '').split('\n')) {
    const fnMatch = line.match(/^\+\s*(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(/);
    if (fnMatch && !addedFns.includes(fnMatch[1])) addedFns.push(fnMatch[1]);
  }
  const meaningfulCommits = (commitLines || []).filter(
    (c) => c && !/^Last Sync:|^chore\(seo\)|^docs: auto-sync|^Merge /i.test(c)
  );
  if (meaningfulCommits.length > 0) {
    for (const c of meaningfulCommits.slice(0, 5)) {
      bullets.push(`- ${c}`);
    }
  } else {
    bullets.push(`- Updated \`index.js\` to **v${toVer}**${fromVer ? ` (from v${fromVer})` : ''}.`);
  }
  if (addedFns.length > 0) {
    bullets.push(`- Added / refactored core helpers: ${addedFns.slice(0, 6).map((f) => `\`${f}()\``).join(', ')}.`);
  }
  bullets.push(
    `- Now tracking **${slashCmds.length}** slash commands, **${ctxCmds.length}** message apps, and **${toggles.length}** live toggles.`
  );
  return bullets.join('\n');
}

async function generateAiReleaseNotes(fromVer, toVer, diff, commitLines) {
  const compactDiff = buildCompactCodeDiff(diff, 16000);
  if (!compactDiff.trim()) {
    console.warn('[AI NOTES] Empty index.js diff — skipping AI release note generation.');
    return '';
  }

  const commitContext =
    commitLines && commitLines.length
      ? `Commit messages since v${fromVer || 'prev'}:\n${commitLines.slice(0, 10).map((c) => `- ${c}`).join('\n')}\n\n`
      : '';

  const prompt =
    `Summarize the user-facing and developer-facing changes in the DevHelper Discord bot between v${fromVer || 'prev'} and v${toVer} from this git diff.\n` +
    `Write 4-7 concise, accurate Markdown bullet points (each starting with "- **Feature/Fix Name:** ...").\n` +
    `Rules:\n` +
    `- Only mention changes actually visible in the diff below. Never invent features.\n` +
    `- Do NOT include a top-level heading or version title (just the bullet list).\n\n` +
    commitContext +
    compactDiff;

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey) {
    const gemModels = [
      (process.env.GEMINI_MODEL || '').trim(),
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-2.5-flash',
    ].filter((x, i, arr) => x && arr.indexOf(x) === i);

    for (const model of gemModels) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            signal: AbortSignal.timeout(25000),
          }
        );
        if (res.ok) {
          const j = await res.json();
          const out = j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (out) {
            console.log(`[AI NOTES OK] Generated release notes via Gemini (${model})`);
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

  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  if (groqKey) {
    for (const model of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b']) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqKey}` },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            messages: [{ role: 'user', content: prompt }],
          }),
          signal: AbortSignal.timeout(25000),
        });
        if (res.ok) {
          const j = await res.json();
          const out = j?.choices?.[0]?.message?.content?.trim();
          if (out) {
            console.log(`[AI NOTES OK] Generated release notes via Groq (${model})`);
            return out;
          }
        } else {
          const errTxt = (await res.text().catch(() => '')).slice(0, 200);
          console.warn(`[AI NOTES WARN] Groq ${model} HTTP ${res.status}: ${errTxt}`);
        }
      } catch (err) {
        console.warn(`[AI NOTES WARN] Groq ${model} error: ${err.message}`);
      }
    }
  }

  if (!geminiKey && !groqKey) {
    console.warn('[AI NOTES INFO] Neither GEMINI_API_KEY nor GROQ_API_KEY is set in GitHub Actions secrets — using diff fallback.');
  }
  return '';
}

if (needsReleaseNotes) {
  const diffText = prevRef ? git(['diff', prevRef, 'HEAD', '--', 'index.js']) : '';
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

  // Clean up any accidental heading wrapper returned by an LLM
  notes = notes.replace(/^#{1,3}\s+What's New[^\n]*\n+/i, '').trim();

  const today = new Date().toISOString().slice(0, 10);
  const latestSection = `### What's New in \`v${version}\` (${today})\n\n${notes}`;
  readme = replaceBlock(readme, 'LATEST_CHANGES', latestSection);

  // Prepend to CHANGELOG.md safely if this version isn't already recorded
  if (changelogMissingVersion) {
    const entry = `## v${version} (${today})\n\n${notes}\n\n`;
    const headerEnd = existingChangelog.indexOf('\n\n');
    const updatedChangelog =
      headerEnd !== -1
        ? existingChangelog.slice(0, headerEnd + 2) + entry + existingChangelog.slice(headerEnd + 2)
        : existingChangelog + '\n' + entry;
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
