# Antigravity 客製化元件開發與審查檢查清單

協助使用者撰寫或審查 Antigravity 客製化元件時，逐項對照以下官方規格與常見踩雷點；若遇到最新欄位或版本差異，先回頭查閱 `references/doc-sources.md` 列的官方即時文件確認。

---

## 1. 外掛清單（`plugin.json`）

- **放置位置**：獨立 Antigravity 外掛放在 `<plugin-root>/plugin.json`；多工具共用儲存庫（同時支援 Claude Code / Cursor）可放 `<plugin-root>/.antigravity-plugin/plugin.json`（優先於根目錄 `plugin.json`）。
- **Schema 與允許欄位**（原生規格 `$schema`: `https://antigravity.google/schemas/v1/plugin.json`，`additionalProperties: false`）：
  - `name`（必填）：小寫 kebab-case（`^[a-z0-9]+(-[a-z0-9]+)*$`），同時作為 MCP 伺服器命名空間前綴（`<name>_<server>`）。
  - `displayName`（Marketplace 必填）：人眼閱讀的標題，**不要**加上 `Plugin` / `MCP` 後綴，也**不要**以 `Antigravity`、`Gemini`、`Claude`、`Cursor` 作為前綴。
  - `version`（Marketplace 必填）：建議採 SemVer（例如 `1.2.0`）。
  - `description`（Marketplace 必填）：1–2 句精簡摘要（建議 120–160 字元）。
  - `logo`（Marketplace 必填）：1:1 正方形相對路徑圖示（`.svg`/`.png`/`.jpg`/`.webp`，至少 128×128px、四周約 10% 透明留白，須同時在淺色與深色主題清晰可辨）。
  - `suggestedPrompts`（建議）：最多 3 筆可點擊啟動提示。
  - `author`、`homepage`、`repository`、`license`、`keywords`：`url`/`homepage`/`repository` 須為合法 `https://` 網址。
  - `skills`（選填）：額外技能目錄相對路徑；若使用預設 `skills/` 目錄則免填。
- **跨工具可攜規格（Agent Plugins 1.0.0 / 1.1.0）**：
  - 若 `$schema` 指向 `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json` 或 `1.1.0`，則技能只從 `skills/<name>/SKILL.md` 載入，MCP 定義改放 `mcp.json`（Antigravity 專屬覆寫放 `com.google.antigravity/mcp_config.json`）。

---

## 2. 技能（`skills/<skill-name>/SKILL.md`）

- **目錄深度**：Antigravity 預設只掃描 `skills/` 下一層目錄；`name` 須為小寫 kebab-case（1–64 字元）且與父資料夾名稱一致。
- **Frontmatter 欄位**：
  - `name`（建議必填）、`description`（必填，1–1,024 字元，第三人稱描述「做什麼」與「何時觸發」，並建議加上負向觸發條件 `Don't use for...` 避免誤觸發）。
  - 選填控制：`disable-slash-command: true`（隱藏 `/<skill-name>` 但仍可自動觸發）、`disable-model-invocation: true`（只能手動 `/<skill-name>` 觸發）。
- **大小與 Token 預算**：
  - 單次讀取上限 800 行或 45 KiB；預載入正文上限 **24,000 bytes**（超過會被截斷且 `agy plugin validate` 會發出警告）；建議正文控制在 **500 行以內**。
  - 所有啟用的使用者技能與子代理、MCP 工具共用 20,000-token 描述預算，因此 `description` 應精簡具體。
- **漸進式揭露（Progressive Disclosure）**：大表格、長清單、多步驟參考資料放到一層深的 `references/`，並在 `SKILL.md` 清楚說明何時讀取哪一份；腳本放 `scripts/`。
- **斜線指令語法**：技能直接對應 `/<skill-name>`（非 `/<plugin>:<skill>`）；同名技能會依優先權覆蓋，只保留單一項目。

---

## 3. 自訂代理與子代理（`agents/<name>.md` 或 `agents/<name>/agent.md`）

- **掃描深度**：`agents/` 下一層，支援 `agents/<name>.md` 與 `agents/<name>/agent.md`。
- **常用 Frontmatter**：
  - `name`（必填，kebab-case）、`description`（必填）。
  - `mainAgent`（預設 `true`，允許 `/agents` 或 `agy --agent <name>` 切換為主代理）。
  - `subagent`（預設 `true`，允許父代理透過 `invoke_subagent` 委派）。
  - `model`（預設 `inherit`，可選 `flash_lite` / `flash` / `pro`）。
  - `commandExecutionPolicy`（預設 `sandbox`，可選 `off` / `auto` / `eager` / `sandbox`）。
  - `inheritMcp` / `inheritCustomizations`（預設 `true`）。
  - `excludeDefaultComponents`（預設 `false`；設為 `true` 會移除預設系統提示與預設工具，包含子代理的 `send_message`）。
- **重要踩雷點（`tools:` 白名單）**：
  - 官方文件已知問題：在 `tools:` 填入未對應或拼錯的工具名稱（例如不同版本／介面間改名的工具），可能導致子代理執行時卡住。除非有明確測試過的最小工具集合，建議省略 `tools:` 並以 `commandExecutionPolicy: sandbox` 與系統提示規則控管邊界。

---

## 4. 規則（`rules/`）

- 外掛根目錄的 `AGENTS.md` 或 `GEMINI.md` **不會**被當作外掛規則載入，必須放在 `rules/` 底下（例如 `rules/AGENTS.md` 作為外掛啟用時常駐規則）。
- 具名規則檔 `rules/<rule-name>.md` 透過 Frontmatter `trigger` 控制：
  - `always_on`：常駐注入。
  - `model_decision`：需搭配 `description`，由模型判斷相關時載入。
  - `glob`：需搭配逗號分隔字串 `globs: "**/*.ts, **/*.tsx"`。
  - `manual`：使用者明確 `@<rule-name>` 才載入。

---

## 5. 生命週期掛鉤（`hooks.json`）

- 原生外掛**必須**放在外掛根目錄 `<plugin-root>/hooks.json`（放 `hooks/hooks.json` 不會自動載入）。
- Hook 指令以 `<plugin-root>` 為 `cwd`，從 `stdin` 讀取 JSON 事件，**必須以 exit code `0` 結束並在 `stdout` 輸出合法 JSON**（非零結束碼會被記錄為錯誤並 fail-open 忽略）。
- 支援事件：`SessionStart`、`PreInvocation`、`PostInvocation`、`PreToolUse`、`PostToolUse`、`Stop`（原生格式）；Agent Plugins 1.1.0 可攜格式改用頂層 `hooks` 物件與 `snake_case` JSON，並支援 `UserPromptSubmit`（無意見時輸出空白，不輸出 `{}`）。

---

## 6. MCP 伺服器（`mcp_config.json`）與 Sidecars（`sidecars/`）

- **MCP**：
  - 執行時期伺服器名稱會加上命名空間 `<plugin-name>_<server-key>`。
  - 本機腳本路徑與快取請使用 `${PLUGIN_ROOT}` 與 `${PLUGIN_DATA}`，勿寫死絕對路徑。
  - 若宣告 `variables`，透過 CLI 安裝後外掛預設會停用，待使用者設定完變數後才啟用。
  - 遠端 OAuth 若有限制 redirect URI，須同時允許 `https://antigravity.google/oauth-callback`（本機）與 `https://antigravity.google/oauth/callback`（Remote Agents）。
- **Sidecars**：`sidecars/<name>/sidecar.json` 僅適用於 Antigravity App 的全域外掛（工作區外掛與 CLI 不執行）；若宣告 `agent_permissions` 或 `arguments`，安裝後會先保持停用直到使用者完成權限審核。

---

## 7. 探索位置與覆蓋優先順序（高 → 低）

1. 工作區層級（從當前目錄往上掃描至 Repo 根目錄）：`.agents/`（亦相容 `.agent/`）
2. 工作區宣告清單：`.agents/skills.json`、`.agents/plugins.json`、`.agents/agents.json`
3. 全域層級：`~/.gemini/config/`（優先於跨工具全域目錄 `~/.agents/skills/`）
4. 內建客製化（Built-in）
5. 全域宣告清單
