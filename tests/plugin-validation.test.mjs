import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function readText(relPath) {
  return readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  assert.ok(match, 'File must start with valid YAML frontmatter delimited by ---');

  const rawFrontmatter = match[1];
  const body = match[2];
  const fields = {};
  const lines = rawFrontmatter.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trimStart().startsWith('#')) {
      continue;
    }

    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    assert.ok(kv, `Unexpected YAML frontmatter line: ${line}`);

    const key = kv[1];
    let value = kv[2].trim();

    if (value === '>-' || value === '>' || value === '|' || value === '|-') {
      const blockLines = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === '')) {
        i += 1;
        blockLines.push(lines[i].trim());
      }
      value = blockLines.filter(Boolean).join(' ');
    } else if (value === '') {
      const listItems = [];
      while (i + 1 < lines.length && /^\s+-\s+/.test(lines[i + 1])) {
        i += 1;
        listItems.push(lines[i].replace(/^\s+-\s+/, '').trim());
      }
      value = listItems;
    } else if (value === 'true') {
      value = true;
    } else if (value === 'false') {
      value = false;
    } else {
      value = value.replace(/^['"]|['"]$/g, '');
    }

    fields[key] = value;
  }

  return { fields, body, rawFrontmatter };
}

test('plugin.json conforms to official Antigravity v1 plugin schema and Marketplace rules', () => {
  const manifest = JSON.parse(readText('plugin.json'));
  const pkg = JSON.parse(readText('package.json'));

  // Note: display_name and suggested_prompts are valid schema aliases; this bundle uses canonical camelCase keys.
  const allowedKeys = new Set([
    '$schema',
    'name',
    'displayName',
    'description',
    'version',
    'disabled',
    'logo',
    'suggestedPrompts',
    'skills',
    'author',
    'homepage',
    'repository',
    'license',
    'keywords',
    'extensions',
  ]);

  for (const key of Object.keys(manifest)) {
    assert.ok(allowedKeys.has(key), `Unexpected plugin.json property: ${key}`);
  }

  assert.equal(manifest.$schema, 'https://antigravity.google/schemas/v1/plugin.json');
  assert.equal(manifest.name, 'antigravity-help');
  assert.match(manifest.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);

  assert.equal(typeof manifest.displayName, 'string');
  assert.ok(manifest.displayName.trim().length > 0);
  assert.doesNotMatch(
    manifest.displayName,
    /^(antigravity|gemini|claude|cursor)\b/i,
    'displayName must not start with forbidden platform prefixes'
  );
  assert.doesNotMatch(
    manifest.displayName,
    /\b(plugin|mcp)$/i,
    'displayName must not end with Plugin or MCP suffix'
  );

  assert.match(manifest.version, /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/);
  assert.equal(manifest.version, pkg.version, 'plugin.json and package.json versions must match');

  assert.equal(typeof manifest.description, 'string');
  assert.ok(
    manifest.description.length >= 60 && manifest.description.length <= 160,
    `description should be concise (got ${manifest.description.length} chars; recommended <= 160)`
  );

  assert.ok(Array.isArray(manifest.suggestedPrompts));
  assert.ok(manifest.suggestedPrompts.length >= 1 && manifest.suggestedPrompts.length <= 3);
  for (const prompt of manifest.suggestedPrompts) {
    assert.equal(typeof prompt, 'string');
    assert.match(prompt, /\S/);
  }

  assert.equal(typeof manifest.author, 'object');
  assert.equal(typeof manifest.author.name, 'string');
  assert.match(manifest.author.url, /^https:\/\//);

  assert.match(manifest.homepage, /^https:\/\//);
  assert.match(manifest.repository, /^https:\/\//);
  assert.doesNotMatch(manifest.repository, /\.git$/);
  assert.equal(manifest.license, 'MIT');

  assert.equal(manifest.logo, 'assets/logo.svg');
  assert.ok(existsSync(path.join(ROOT_DIR, manifest.logo)), 'logo asset must exist');
  const svg = readText(manifest.logo);
  assert.match(svg, /^<svg\b/);
  assert.match(svg, /viewBox="0 0 128 128"/);
});

test('skills/ contains single agy-help skill meeting frontmatter, budget, and progressive-disclosure rules', () => {
  const skillDirs = readdirSync(path.join(ROOT_DIR, 'skills'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  assert.deepEqual(skillDirs, ['agy-help']);

  const content = readText('skills/agy-help/SKILL.md');
  const { fields, body } = parseFrontmatter(content);

  assert.equal(fields.name, 'agy-help');
  assert.match(fields.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(fields.name.length <= 64);

  assert.equal(typeof fields.description, 'string');
  assert.ok(fields.description.length >= 40 && fields.description.length <= 1024);
  assert.match(
    fields.description,
    /Don't use|Do not use/i,
    'SKILL.md description must include an explicit negative trigger'
  );

  const lineCount = body.split(/\r?\n/).length;
  const bodyBytes = Buffer.byteLength(body, 'utf8');
  assert.ok(lineCount < 500, `SKILL.md body should be under 500 lines (got ${lineCount})`);
  assert.ok(bodyBytes < 24000, `SKILL.md body must be under 24,000 bytes (got ${bodyBytes})`);

  const refsDir = path.join(ROOT_DIR, 'skills', 'agy-help', 'references');
  const refEntries = readdirSync(refsDir, { withFileTypes: true });
  assert.ok(refEntries.length >= 3, 'references/ should contain focused reference guides');

  for (const entry of refEntries) {
    assert.ok(entry.isFile(), `references/${entry.name} must stay one level deep`);
    assert.ok(entry.name.endsWith('.md'), `references/${entry.name} must be a Markdown file`);
    const refContent = readText(`skills/agy-help/references/${entry.name}`);
    assert.ok(refContent.trim().length > 100);
    assert.ok(
      body.includes(`references/${entry.name}`),
      `SKILL.md must link to references/${entry.name}`
    );
  }

  const linkedRefs = [...body.matchAll(/\(references\/([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(linkedRefs.length >= 3, 'SKILL.md should link to its bundled reference files');
  for (const refName of linkedRefs) {
    assert.ok(
      existsSync(path.join(refsDir, refName)),
      `Broken reference link in SKILL.md: references/${refName}`
    );
  }
});

test('agents/agy-help/agent.md uses safe frontmatter and read-only advisor guardrails', () => {
  const content = readText('agents/agy-help/agent.md');
  const { fields, body } = parseFrontmatter(content);

  assert.equal(fields.name, 'agy-help');
  assert.equal(typeof fields.description, 'string');
  assert.ok(fields.description.length >= 40);
  assert.match(fields.description, /\bthemes\b/i, 'agent.md description must include themes');
  assert.equal(fields.mainAgent, true);
  assert.equal(fields.subagent, true);
  assert.equal(
    fields.inheritMcp,
    false,
    'agent.md must set inheritMcp: false to enforce hard tool-layer read-only isolation'
  );
  assert.equal(fields.inheritCustomizations, true);
  assert.equal(fields.commandExecutionPolicy, 'sandbox');
  assert.deepEqual(
    fields.tools,
    ['read_file', 'run_command', 'manage_task', 'search_web', 'send_message'],
    'agent.md must declare the verified minimal read-only tool allowlist including run_command'
  );
  for (const forbiddenTool of ['write_file', 'edit_file', 'find_by_name', 'grep_search', 'list_dir']) {
    assert.equal(
      fields.tools.includes(forbiddenTool),
      false,
      `agent.md tools must not include ${forbiddenTool}`
    );
  }

  assert.match(body, /唯讀/, 'agent.md must enforce read-only advisor mode');
  assert.match(body, /MCP.*唯讀|唯讀.*MCP/, 'agent.md must restrict inherited MCP tools to read-only use');
  assert.ok(
    body.includes('inheritMcp: false'),
    'agent.md must document inheritMcp: false hard tool-layer isolation'
  );
  assert.ok(body.includes('doc-sources.md'), 'agent.md must mention doc-sources.md');
  assert.ok(body.includes('customization-checklist.md'), 'agent.md must mention customization-checklist.md');
  assert.ok(body.includes('diagnostic-commands.md'), 'agent.md must mention diagnostic-commands.md');
  assert.ok(body.includes('<skills>'), 'agent.md must resolve references dynamically from <skills>');
  assert.ok(
    body.includes('agy plugin list --json'),
    'agent.md must document agy plugin list --json fallback for locating references'
  );
  assert.equal(
    body.includes('`skills/agy-help/references/'),
    false,
    'agent.md must not hardcode bare workspace-relative reference paths'
  );
});

test('agent.md and SKILL.md ban legacy three-track audit output templates and enforce plain-language answers', () => {
  const targets = ['agents/agy-help/agent.md', 'skills/agy-help/SKILL.md'];
  const forbiddenLegacyPatterns = [
    /正向實證三軌協議/,
    /###\s*步驟\s*1：強制證據錨定/,
    /###\s*步驟\s*2：三態閉環輸出/,
    /軌道\s*1【/,
    /軌道\s*2【/,
    /軌道\s*3【/,
    /唯一合法表述為/,
    /Strict Ternary Output/i,
    /Mandatory Evidence Anchor/i,
  ];

  for (const relPath of targets) {
    const content = readText(relPath);
    for (const pattern of forbiddenLegacyPatterns) {
      assert.doesNotMatch(
        content,
        pattern,
        `${relPath} must not contain legacy three-track template pattern: ${pattern}`
      );
    }

    assert.match(
      content,
      /嚴禁.{0,25}(內部|術語|模板)/,
      `${relPath} must explicitly forbid leaking internal audit templates/jargon`
    );
    assert.match(
      content,
      /(第一段直接給答案|開頭直給結論或答案)/,
      `${relPath} must require answer-first replies`
    );
  }
});

test('bilingual READMEs are up to date and legacy doc/ artifacts are removed', () => {
  assert.equal(existsSync(path.join(ROOT_DIR, 'doc')), false, 'Legacy doc/ directory must be removed');

  for (const readmePath of ['README.md', 'README.zh-TW.md']) {
    const content = readText(readmePath);
    assert.ok(
      content.includes('/antigravity-help:agy-help'),
      `${readmePath} must document /antigravity-help:agy-help plugin slash command`
    );
    assert.ok(
      content.includes('agy --agent agy-help'),
      `${readmePath} must document agy --agent agy-help`
    );
    assert.ok(content.includes('themes/'), `${readmePath} must include themes/ component`);
    assert.ok(
      content.includes('inheritMcp: false'),
      `${readmePath} must document inheritMcp: false tool-layer isolation`
    );
    assert.ok(
      content.includes('Android / iOS / iPadOS'),
      `${readmePath} must list Android / iOS / iPadOS for Antigravity Mobile`
    );
    assert.ok(
      content.includes('needs review'),
      `${readmePath} must reflect the 1.6.2 needs review hook gate in troubleshooting example`
    );
    if (readmePath === 'README.zh-TW.md') {
      assert.equal(
        content.includes('同名技能被覆蓋'),
        false,
        'README.zh-TW.md must not contradict Example 1 regarding plugin skill coexistence'
      );
    }
    assert.doesNotMatch(
      content,
      /Positive Affirmative Protocol|正向實證三軌協議|三態閉環/i,
      `${readmePath} must not promote legacy three-track protocol terminology`
    );
    assert.ok(content.includes('assets/'));
    assert.ok(content.includes('references/'));
    assert.ok(content.includes('plugin-validation.test.mjs'));
  }
});

test('references stay aligned with agy CLI 1.6.2 facts and valid official URLs', () => {
  const diagnostics = readText('skills/agy-help/references/diagnostic-commands.md');
  assert.match(
    diagnostics,
    /`agy version`.*不存在/,
    'diagnostic-commands.md should explicitly warn that `agy version` does not exist'
  );
  assert.doesNotMatch(
    diagnostics,
    /^-\s+`agy version`\b/m,
    'diagnostic-commands.md must not list `agy version` as a standalone valid command'
  );
  assert.doesNotMatch(
    diagnostics,
    /^- `agy --version`\s*\/\s*`agy version`/m,
    'diagnostic-commands.md must not list `agy version` as a valid command'
  );
  assert.doesNotMatch(
    diagnostics,
    /(?<!AGY_)CLI_GRAPHICS/,
    'diagnostic-commands.md must not recommend deprecated CLI_GRAPHICS without AGY_ prefix'
  );
  assert.ok(diagnostics.includes('agy --output-format json agents'));
  assert.ok(diagnostics.includes('agy -p "/skills" --output-format json'));
  assert.match(diagnostics, /operation not permitted.*不可誤判|沙盒.*operation not permitted/s);
  assert.match(diagnostics, /config\.json.*硬編碼禁止讀取/);
  assert.match(diagnostics, /settings\.json.*硬編碼禁止讀取/);
  assert.match(diagnostics, /sidecar\.log.*硬編碼禁止讀取/);

  const checklist = readText('skills/agy-help/references/customization-checklist.md');
  assert.ok(checklist.includes('https://antigravity.google.com/oauth/callback'));
  assert.equal(
    checklist.includes('https://antigravity.google/oauth/callback'),
    false,
    'customization-checklist.md must not contain the wrong Remote Agents OAuth callback domain'
  );
  assert.ok(checklist.includes('伺服器名稱加上命名空間'));
  assert.equal(
    checklist.includes('工具名稱加上命名空間'),
    false,
    'customization-checklist.md must distinguish server namespace from tool prefix'
  );
  assert.ok(checklist.includes('PLUGIN_DATA'));
  assert.ok(checklist.includes('themes/'));

  const docSources = readText('skills/agy-help/references/doc-sources.md');
  for (const requiredUrl of [
    'https://antigravity.google/docs/dynamic-workflows',
    'https://antigravity.google/docs/themes',
    'https://antigravity.google/docs/gemini-api',
    'https://antigravity.google/docs/mobile/overview',
    'https://antigravity.google/docs/llms.txt',
  ]) {
    assert.ok(docSources.includes(requiredUrl), `doc-sources.md must include ${requiredUrl}`);
  }
  assert.doesNotMatch(
    docSources,
    /https:\/\/antigravity\.google\/docs\/workflows(?![a-z-])/i,
    'doc-sources.md must not link to 404 docs/workflows'
  );
  assert.equal(
    docSources.includes('(Gemini 4 Neon / Carbon / Hydrogen / Orchestrator)'),
    false,
    'doc-sources.md must not hardcode the incomplete legacy model list'
  );
});
