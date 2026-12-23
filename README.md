# antigravity-help

English | [繁體中文](README.zh-TW.md)

**AGY Help Assistant** is a read-only help agent and skill plugin for the Google Antigravity (AGY) ecosystem and Customization System.

It supports Google Antigravity across all surfaces—Antigravity App (Antigravity 2.0 Desktop Application), Antigravity Mobile (Android / iOS / iPadOS), Antigravity Command-Line Interface (CLI) (`agy`), IDE Extensions (VS Code, JetBrains, Visual Studio, Eclipse, Android Studio, Zed, Xcode, ACP), Antigravity Integrated Development Environment (IDE), and the Antigravity Python SDK (`google-antigravity`)—delivering direct, plain-language answers backed by behind-the-scenes verification against official docs and local runtime state.

## Installation

Install the plugin globally using the Antigravity CLI:

```bash
agy plugin install https://github.com/AndyAWD/antigravity-help-agent
```

## Key Features

1. **Answer-First, Plain-Language Responses**: Leads directly with the answer, verdict, or actionable steps in the language you asked—keeping evidence verification strictly behind the scenes instead of dumping rigid audit templates or internal jargon.
2. **Evidence-Backed Verification**: Checks assumptions, speculative UI mockups, flags, and config syntax against local built-in manuals, live `antigravity.google` docs (`.md` mirrors and JSON APIs), official GitHub repos, and read-only CLI inspection to prevent sycophantic hallucinations.
3. **Four Everyday Workflows**: Covers product usage Q&A, feature/UI claim verification, customization authoring and review (`plugin.json`, `SKILL.md`, `agent.md`, `rules/`, `hooks.json`, `mcp_config.json`, `sidecars/`, `themes/`), and local environment troubleshooting.
4. **Progressive-Disclosure Reference Architecture**: Keeps `agent.md` and `SKILL.md` within the 500-line / 24,000-byte preloaded budget while loading detailed source catalogs, schema checklists, and diagnostic commands on demand from `skills/agy-help/references/`.
5. **Read-Only Advisor Guardrails**: Explicitly locks `agent.md` to 5 native read-only tools (`read_file`, `run_command`, `manage_task`, `search_web`, `send_message`—omitting `write_file`/`edit_file`) and sets `inheritMcp: false` to remove `call_mcp_tool` at the tool layer (`agy 1.6.2` keeps only read-only `list_resources`/`read_resource`), paired with `commandExecutionPolicy: sandbox` and strict read-only rules.
6. **Flexible Invocation & Built-in Complement**: Invoke `/antigravity-help:agy-help` in `agy CLI 1.6.2+` (also referenced as `/agy-help` in standalone docs), switch to the dedicated `agy-help` agent via `/agents` or `agy --agent agy-help`, or delegate verification tasks to it as a background subagent. Compared with the built-in `/antigravity-guide` and `/agy-customizations` skills, this plugin adds a locked read-only advisor boundary, anti-sycophancy verification, and local CLI troubleshooting recipes.

## Plugin Management

• List installed plugins:

  ```bash
  agy plugin list
  ```

• Enable this plugin:

  ```bash
  agy plugin enable antigravity-help
  ```

• Disable this plugin:

  ```bash
  agy plugin disable antigravity-help
  ```

• Uninstall this plugin:

  ```bash
  agy plugin uninstall antigravity-help
  ```

## Directory Structure

```text
antigravity-help-agent/
├── plugin.json
├── package.json
├── LICENSE
├── README.md
├── README.zh-TW.md
├── assets/
│   └── logo.svg
├── agents/
│   └── agy-help/
│       └── agent.md
├── skills/
│   └── agy-help/
│       ├── SKILL.md
│       └── references/
│           ├── customization-checklist.md
│           ├── diagnostic-commands.md
│           └── doc-sources.md
└── tests/
    └── plugin-validation.test.mjs
```

## Commands and Skills

Once installed and enabled, trigger the assistant naturally in chat or invoke it directly:

### 1. Help Assistant Skill (`/antigravity-help:agy-help`)

```text
/antigravity-help:agy-help
```

*(Note: `agy CLI 1.2.7+ / 1.6.2` registers plugin skills with the `<plugin>:<skill>` prefix; online docs still show `/agy-help` without the prefix.)*

- **When to Use**: When asking how an Antigravity feature works, checking whether a behavior or UI mockup actually exists, reviewing customization files, or troubleshooting local settings inside any active session.
- **How It Works**:
  1. Dynamically resolves and loads only the relevant reference file from the installed plugin's `references/` folder (`skills/agy-help/references/` in this repo) based on your question.
  2. Verifies against official docs (`antigravity.google` / built-in manuals) or read-only local diagnostics before answering.
  3. Responds directly with the answer, clear steps or fixes, and concise source links.
- **Parameters / Examples**:
```text
/antigravity-help:agy-help Check whether my plugin.json and hooks.json follow Antigravity 1.6.2 rules
```

### 2. Dedicated Help Agent (`agy-help`)

```text
/agents
```

Or launch directly from your terminal:

```bash
agy --agent agy-help
```

- **When to Use**: When you want a dedicated read-only Antigravity advisor session in the CLI or Antigravity App, or when letting a primary agent delegate Antigravity spec checks to a background subagent.
- **How It Works**:
  1. Runs with 5 explicit native read-only tools (`read_file`, `run_command`, `manage_task`, `search_web`, `send_message`), `inheritMcp: false` (removing `call_mcp_tool`), and `commandExecutionPolicy: sandbox`.
  2. Resolves reference guides dynamically from `<skills>`, falling back to `agy plugin list --json` or the default global install path.
- **Parameters / Examples**:
```bash
agy --agent agy-help -p "Diagnose why my installed plugin skill is not showing up"
```

## Usage Examples

### Example 1: Verifying a Hypothetical UI Behavior

**Question**:
> If two installed plugins both define a `commit` skill, will typing `/commit` show `/plugin-a:commit` and `/plugin-b:commit` for me to pick from?

**Expected Style of Reply**:
> In `agy CLI 1.2.7+ / 1.6.2`, yes—plugin skills are registered with their plugin prefix, so both `/plugin-a:commit` and `/plugin-b:commit` coexist in `/skills` without shadowing each other. Only standalone/built-in skills use the unprefixed `/<skill-name>` form (where higher priority overrides lower priority). Note that the online docs (`docs/slash-commands` and `docs/plugins`) currently still describe plugin skills without the `/<plugin>:<skill>` prefix.
>
> **Sources**: `agy -p "/skills" --output-format json`, `agy changelog` (`1.2.7` / `1.5.17`), [Agent skills](https://antigravity.google/docs/skills), [Slash commands](https://antigravity.google/docs/slash-commands)

### Example 2: Reviewing a Plugin Manifest

**Question**:
> Can you check whether my `plugin.json` and `hooks.json` follow Antigravity's latest plugin rules?

**Expected Style of Reply**:
> Summarizes pass/fail items up front, flags concrete issues (for example, `displayName` prefixes/suffixes, `hooks.json` placed inside `hooks/` instead of the plugin root, or `SKILL.md` exceeding the 24 KB preloaded body limit), and provides copy-pasteable JSON/Markdown fixes without modifying your files.

### Example 3: Diagnosing a Missing Plugin Skill

**Question**:
> I installed a plugin via CLI, but its skills and MCP tools aren't showing up. Why?

**Expected Style of Reply**:
> Runs read-only CLI checks (`agy plugin list --json`, `agy -p "/skills" --output-format json`), pinpoints the exact cause (such as `needs setup` for unconfigured MCP `variables`, `needs review` for unreviewed `hooks.json` in `1.6.2`, a skill directory nested deeper than `skills/<name>/SKILL.md`, or needing `/skills reload`), and gives the exact command to fix it—without attempting to read protected files like `config.json`.

## Validation and Testing

Run the zero-dependency Node validation suite locally:

```bash
npm test
```

Validate the plugin bundle with the Antigravity CLI before publishing:

```bash
agy plugin validate --strict .
```

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
