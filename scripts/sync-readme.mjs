import fs from 'node:fs';
import { execSync } from 'node:child_process';

const indexSrc = fs.readFileSync('index.js', 'utf8');
let readme = fs.readFileSync('README.md', 'utf8');

const verMatch = indexSrc.match(/const\s+BOT_VERSION\s*=\s*['"]([^'"]+)['"]/);
const version = verMatch ? verMatch[1] : '0.0.0';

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
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return text;
  return text.slice(0, sIdx + start.length) + '\n' + content.trim() + '\n' + text.slice(eIdx);
}

function replaceInline(text, marker, content) {
  const start = `<!-- AUTO:${marker}:START -->`;
  const end = `<!-- AUTO:${marker}:END -->`;
  const sIdx = text.indexOf(start);
  const eIdx = text.indexOf(end);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return text;
  return text.slice(0, sIdx + start.length) + content + text.slice(eIdx);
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

readme = replaceBlock(readme, 'VERSION', `# DevHelper (\`v${version}\`)`);
readme = replaceBlock(readme, 'COMMANDS', cmdRows);
readme = replaceBlock(readme, 'TOGGLES', toggleRows);

// 3. Check if BOT_VERSION changed compared to HEAD~1 -> generate release notes!
let prevVersion = '';
let diffText = '';
try {
  const prevIndex = execSync('git show HEAD~1:index.js', { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  const pm = prevIndex.match(/const\s+BOT_VERSION\s*=\s*['"]([^'"]+)['"]/);
  prevVersion = pm ? pm[1] : '';
  diffText = execSync('git diff HEAD~1 HEAD -- index.js', { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
} catch (_) {}

async function generateAiReleaseNotes(fromVer, toVer, diff) {
  const trimmedDiff = String(diff || '').slice(0, 14000);
  if (!trimmedDiff.trim()) return '';
  const prompt =
    `Summarize the user-facing changes in DevHelper Discord bot between v${fromVer || 'prev'} and v${toVer} from this git diff.\n` +
    `Write 4-7 concise, accurate Markdown bullet points grouped cleanly (e.g. New Features, Security & Performance Fixes). Never invent features not present in the diff.\n\n` +
    trimmedDiff;

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (res.ok) {
        const j = await res.json();
        const out = j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (out) return out;
      }
    } catch (_) {}
  }

  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  if (groqKey) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          temperature: 0.2,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (res.ok) {
        const j = await res.json();
        const out = j?.choices?.[0]?.message?.content?.trim();
        if (out) return out;
      }
    } catch (_) {}
  }
  return '';
}

const versionBumped = Boolean(prevVersion && prevVersion !== version);
if (versionBumped) {
  let notes = await generateAiReleaseNotes(prevVersion, version, diffText);
  if (!notes) {
    let commitMsg = '';
    try {
      commitMsg = execSync('git log -1 --pretty=%B', { encoding: 'utf8' }).trim();
    } catch (_) {}
    notes = [
      `- Updated \`index.js\` to **v${version}** (from v${prevVersion}).`,
      commitMsg ? `- Latest commit: ${commitMsg.split('\n')[0]}` : '- Synced latest command and toggle documentation.',
      `- Now tracking **${slashCmds.length}** slash commands, **${ctxCmds.length}** message apps, and **${toggles.length}** live toggles.`,
    ].join('\n');
  }

  const today = new Date().toISOString().slice(0, 10);
  const latestSection = `### What's New in \`v${version}\` (${today})\n\n${notes}`;
  readme = replaceBlock(readme, 'LATEST_CHANGES', latestSection);

  // Prepend to CHANGELOG.md safely
  const entry = `## v${version} (${today})\n\n${notes}\n\n`;
  let existingChangelog = '# Changelog\n\nAll notable releases of **DevHelper** are documented here.\n\n';
  if (fs.existsSync('CHANGELOG.md')) {
    existingChangelog = fs.readFileSync('CHANGELOG.md', 'utf8');
  }
  if (!existingChangelog.includes(`## v${version} (`)) {
    const headerEnd = existingChangelog.indexOf('\n\n');
    const updatedChangelog =
      headerEnd !== -1
        ? existingChangelog.slice(0, headerEnd + 2) + entry + existingChangelog.slice(headerEnd + 2)
        : existingChangelog + '\n' + entry;
    fs.writeFileSync('CHANGELOG.md', updatedChangelog, 'utf8');
  }
  fs.writeFileSync('.release-notes.tmp.md', `## DevHelper v${version}\n\n${notes}\n`, 'utf8');
  console.log(`Updated README.md & CHANGELOG.md for version bump v${prevVersion} -> v${version}`);
} else {
  console.log(`Synced README.md markers for v${version} (${slashCmds.length} commands, ${toggles.length} toggles)`);
}

fs.writeFileSync('README.md', readme, 'utf8');
