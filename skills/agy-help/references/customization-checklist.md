# Antigravity 客製化元件開發與審查檢查清單

協助使用者撰寫或審查 Antigravity 客製化元件時，逐項對照以下官方規格與常見踩雷點；若遇到最新欄位或版本差異，先回頭查閱 `references/doc-sources.md` 列的官方即時文件與本機唯讀 CLI 輸出確認。

---

## 1. 外掛清單（`plugin.json`）

- **放置位置**：
  - 獨立 Antigravity 外掛放在 `<plugin-root>/plugin.json`。
  - 多工具共用儲存庫（同時支援 Claude Code / Cursor / Gemini CLI）可放 `<plugin-root>/.antigravity-plugin/plugin.json`（優先於根目錄 `plugin.json`）或 `.gemini-plugin/plugin.json`（`1.3.2`）。
- **Schema 與允許欄位**（原生規格 `$schema`: `https://antigravity.google/schemas/v1/plugin.json`，`additionalProperties: false`，大小寫有區分）：
  - `name`：Schema 驗證規則為 `^[a-zA-Z0-9_-]+$`；`agy plugin install` 與 Marketplace 必填（Marketplace 建議小寫 kebab-case `^[a-z0-9]+(-[a-z0-9]+)*$`），同時作為 MCP 伺服器命名空間前綴（`<name>_<server>`）。本機資料夾直接載入若省略 `name`，會退回資料夾名稱。
  - `displayName`（別名 `display_name`，兩者並存時 `displayName` 優先；Marketplace 必填）：人眼閱讀標題，**不要**加上 `Plugin` / `MCP` 後綴，也**不要**以 `Antigravity`、`Gemini`、`Claude`、`Cursor` 作為前綴。
  - `version`（Marketplace 必填）：建議採 SemVer（例如 `1.2.0`）；Schema 接受任意字串。
  - `description`（Marketplace 必填）：1–2 句精簡摘要（建議 120–160 字元）。
  - `disabled`（選填，預設 `false`）：僅在 `~/.gemini/config/config.json` 無對應記錄時作為初始啟用狀態；使用者在介面或 CLI 手動啟用／停用後一律以 `config.json` 為準。
  - `logo`（Marketplace 必填）：相對路徑 `.svg` / `.png` / `.jpg` / `.jpeg` / `.webp`（至少 128×128px、四周約 10% 透明留白、淺色／深色主題皆清楚可辨；不得含反斜線、不得越出外掛根目錄或置於 `.github/` 等點開頭資料夾）。官方 Schema 亦允許 `google.com`、`gstatic.com`、`googleusercontent.com` 的 `https://` 網址（供第一方官方外掛使用）；第三方提交應打包相對路徑。
  - `suggestedPrompts`（別名 `suggested_prompts`，建議）：最多 3 筆可點擊啟動提示；超過 3 筆會觸發驗證警告。
  - `skills`（選填）：額外技能目錄相對路徑，接受**單一字串或字串陣列**；若僅使用預設 `skills/` 目錄則免填。
  - `author`（選填）：接受字串，或 `{"name", "email"?, "url"?}` 物件。
  - `homepage`、`repository`、`license`、`keywords`：網址須為合法 `https://`；`repository` 在 Schema v1 為字串網址（部分文件與載入器亦相容 `{"type": "git", "url": "https://..."}`）。
  - `extensions`（選填）：依命名空間區隔的用戶端專屬設定物件；`extensions["com.google.antigravity"]` 內未知鍵自 `1.5.2` 起改報警告（原為錯誤）。
  - **棄用鍵**：`source`、`sourcePath`、`source_path` 僅供舊版匯入相容，勿手動設定。
- **`category` 與 Schema 落差**：
  - `agy 1.5.3+` 的 `agy plugin validate` 已接受非空字串 `category` 欄位；但現行線上 `schemas/v1/plugin.json`（`additionalProperties: false`）尚未加入該鍵。
  - 執行時期載入器會**靜默略過未知欄位**（但已知欄位型別錯誤會導致外掛無法載入），而 `agy plugin validate --strict` 會對未知欄位報錯。
- **附加結構、相容與安全限制**：
  - 外掛可額外包含 `bin/`（`1.3.2`）、`contextProviders`（`1.4.6`）、根目錄 `skills.json` / `rules.json` / `agents.json` / `sidecars.json`，以及 `auth.json` / `remote_auth.json`（支援 `"optional": true` `1.4.12` 與 `additionalAllowedUnauthenticatedHTTPHosts` `1.5.29`）。
  - 符號連結（symlink）受限於允許根目錄（`1.6.1` / `1.6.2` 強化），不得逃逸。
  - 外掛清單與 JSON 檔相容 UTF-8 BOM（`1.5.11`）。
  - 外掛**不載入** `commands/` 與舊版 `workflows/` 目錄（`1.4.3`）；Marketplace 打包會丟棄點開頭目錄（如 `.github/`）與 `__pycache__`。
- **跨工具可攜規格（Agent Plugins 1.0.0 / 1.1.0）**：
  - 若 `$schema` 指向 `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json` 或 `1.1.0`，則技能只從 `skills/<name>/SKILL.md` 載入，MCP 定義改放 `mcp.json`（Antigravity 專屬覆寫放 `com.google.antigravity/mcp_config.json`）。

---

## 2. 技能（`skills/<skill-name>/SKILL.md`）

- **目錄深度與版本化目錄**：
  - Antigravity 預設只掃描 `skills/` 下一層目錄；`name` 須為小寫 kebab-case（1–64 字元）且與父資料夾名稱一致。省略 `name` 會退回資料夾名稱，但驗證器會發出警告（`1.4.1` / `1.5.10`）。
  - 版本化技能目錄 `<package>/<version>/SKILL.md` 僅載入標記 `stable` 或最高 SemVer 的單一版本（`1.5.21`）。
- **Frontmatter 欄位**：
  - `name`（建議必填）、`description`（必填，1–1,024 字元，第三人稱描述「做什麼」與「何時觸發」，並建議加上負向觸發條件 `Don't use for...` 避免誤觸發）。
  - 選填控制：`disable-slash-command: true`（隱藏斜線指令但仍可自動觸發）、`disable-model-invocation: true`（只能手動以斜線指令觸發）、`metadata.icon`（圖示）。
- **大小、Token 預算與長對話壓縮**：
  - 單次讀取上限 800 行或 45 KiB（`46,080` bytes）；預載入正文上限 **24,000 bytes**（超過會從底部截斷且 `agy plugin validate` 會發出警告）；建議正文控制在 **500 行以內**。
  - 所有啟用的使用者技能與子代理、工作流、MCP 工具共用 20,000-token 描述預算（與規則預算獨立）；**內建技能自 `1.5.30` 起不計入此預算**。超出預算時先逐出全域 `~/.gemini`，再逐出工作區（`1.5.24`），被逐出項目會縮減為僅剩名稱。
  - 顯式透過斜線指令呼叫技能時仍會傳遞 `SKILL.md` 路徑（`1.5.22`）；長對話壓縮時會列出已讀技能提醒模型重新讀取（`1.6.2`）。
- **漸進式揭露（Progressive Disclosure）**：大表格、長清單、多步驟參考資料放到一層深的 `references/`，並在 `SKILL.md` 清楚說明何時讀取哪一份；腳本放 `scripts/`。
- **斜線指令語法與同名碰撞（文件與 CLI 實作差異）**：
  - 獨立與內建技能直接使用 `/<skill-name>`，同作用域同名技能會依優先權覆蓋，只保留單一項目。
  - **`agy CLI 1.2.7+ / 1.6.2` 實測行為**：外掛技能在 `/skills` 與斜線指令中會加上外掛前綴 `/<plugin>:<skill>`（例如 `/antigravity-help:agy-help`），不同外掛定義同名技能（例如 `chemistry:pubmed-database` 與 `scientific-literature:pubmed-database`）會**同時並存、互不遮蔽**。
  - **官方文件落差**：線上 `docs/slash-commands` 與 `docs/plugins` 目前仍寫外掛技能直接使用無前綴 `/<skill-name>`；回覆使用者時須區分「官方線上文件寫法」與「`agy CLI 1.6.2` 實際註冊行為」。

---

## 3. 自訂代理與子代理（`agents/<name>.md` 或 `agents/<name>/agent.md`）

- **掃描深度與格式**：`agents/` 下一層，支援 `agents/<name>.md` 與 `agents/<name>/agent.md`。CLI 忽略舊版 `agent.json`（`1.4.1`）。
- **常用 Frontmatter**：
  - `name`（必填，kebab-case）、`description`（必填）。
  - `mainAgent`（預設 `true`，允許 `/agents` 或 `agy --agent <name>` 切換為主代理）。
  - `subagent`（預設 `true`，允許父代理透過 `invoke_subagent` 委派）。
  - `model`（預設 `inherit`，可選 `flash_lite` / `flash` / `pro`；`1.6.2` 起個人 Google 帳戶於 Gemini 主對話下，可直接指定模型選單中已啟用的任一 Gemini 模型）。
  - `effort`（思考強度）、`hidden`（隱藏代理）。
  - `commandExecutionPolicy`（預設 `sandbox`，可選 `off` / `auto` / `eager` / `sandbox`）。
  - `inheritMcp` / `inheritCustomizations`（預設 `true`；實測 `agy 1.6.2` 設為 `inheritMcp: false` 會移除 `call_mcp_tool`，僅保留唯讀 `list_resources` / `read_resource`）、`mcpServers`（專屬 MCP 伺服器）。
  - `skills`、`plugins`、`rules`、`agents`、`hooks`（字串陣列）：相對路徑相對於代理 `.md` 所在目錄、`//` 相對於儲存庫／工作區根目錄、`/` 為絕對路徑。
  - `excludeDefaultComponents`（預設 `false`；設為 `true` 會移除預設系統提示與預設工具，包含子代理的 `send_message`）。
- **`tools:` 白名單的雙面注意事項**：
  - **省略 `tools:` 會縮減工具集**：`agy 1.6.2` 內建 `migrate-agent-settings` 技能與實測皆確認，省略 `tools:` 只會取得精簡唯讀預設工具集（實測 `agy --agent agy-help` 省略 `tools:` 時**不含** `run_command`、`write_file`、`edit_file`，僅含 `read_file`、`search_web`、`send_message`、`manage_task` 等）。需要執行命令或編輯檔案的自訂代理**必須顯式宣告 `tools:`**。
  - **已知工具驗證陷阱**：線上 `docs/subagents.md` 仍註明填入未對應或拼錯的工具名稱可能導致子代理執行卡住；撰寫 `tools:` 時必須使用現行精確原生工具名（如 `read_file`、`edit_file`、`write_file`、`run_command`、`manage_task`、`search_web`、`send_message`）。
  - `find_by_name`、`grep_search`、`list_dir` 自 `1.2.7` 已從預設工具集退役，僅在顯式列於 `tools:` 時啟用。
  - 列出 `invoke_subagent` 時才會自動注入可用子代理名冊（`1.2.5`）；子代理預設採非互動模式，省略 `ask_question` 與 `update_steps`（`1.6.0`）。

---

## 4. 規則（`rules/`）

- 外掛根目錄的 `AGENTS.md` 或 `GEMINI.md` **不會**被當作外掛規則載入，必須放在 `rules/` 底下（例如 `rules/AGENTS.md` 作為外掛啟用時常駐規則）。無 Frontmatter 的 `rules/README.md` 會被驗證器自動略過（`1.4.1`）。
- 獨立 `AGENTS.md` / `GEMINI.md` 支援選填 YAML Frontmatter 的 `description` / `summary`（`1.5.23`）；對話產物目錄內的 `AGENTS.md` / `GEMINI.md` 不再誤載入為規則（`1.6.2`）。
- **大小與 Token 預算**：
  - 單檔上限 **24,000 bytes**（含展開 `@[label](path)` 之後的大小，超長將於換行邊界截斷；`1.5.32` 起阻擋工作區規則的 include 逃逸出工作區）。
  - `always_on` 與全域規則共用獨立的 **20,000-token `defaultRulesBudget`**（不擠壓技能／子代理／MCP 預算；內建外掛規則豁免），超出時降級為路徑與描述指標。
- 具名規則檔 `rules/<rule-name>.md` 透過 Frontmatter `trigger` 控制：
  - `always_on`：常駐注入。
  - `model_decision`：需搭配 `description`，由模型判斷相關時載入。
  - `glob`：需搭配**單一逗號分隔字串** `globs`（非 YAML 陣列）。
  - `manual`：使用者明確 `@<rule-name>` 才載入。
- **`globs` 常見踩雷規則**：比對對象是**絕對路徑與檔名**；須手動展開大括號（`**/*.{ts,tsx}` 改寫為 `**/*.ts, **/*.tsx`），工作區相對路徑須加上 `**/` 前綴（`src/**/*.ts` 改寫為 `**/src/**/*.ts`）。

---

## 5. 生命週期掛鉤（`hooks.json`）

- 原生外掛**必須**放在外掛根目錄 `<plugin-root>/hooks.json`（放 `hooks/hooks.json` 不會自動載入）。
- **Hook 審查與可攜格式**：
  - `1.6.2` 起，包含 `hooks` 的外掛在安裝或啟用前須經使用者審查，未審查前會顯示 `needs review` 並維持停用。
  - 原生格式支援事件：`SessionStart`、`PreInvocation`、`PostInvocation`、`PreToolUse`、`PostToolUse`、`Stop`。
  - Agent Plugins 1.1.0 可攜格式改用頂層 `hooks` 物件與 `snake_case` JSON，並支援 `UserPromptSubmit`（無意見時輸出空白，不輸出 `{}`）；僅限本機工作階段執行（不支援 `--remote-agent`），`1.6.2` `/hooks` 會將其標示為唯讀列出。
- **環境變數與 `cwd`**：
  - Hook 指令以 `<plugin-root>` 為 `cwd`，從 `stdin` 讀取 JSON 並於 `stdout` 輸出合法 JSON。
  - `PLUGIN_ROOT` 與 `PLUGIN_DATA` 以**環境變數**傳入，不會做字串模板替換。因 `cwd` 已是外掛根目錄，`command` 內寫 `$PLUGIN_ROOT` / `${PLUGIN_ROOT}` 會觸發 `agy plugin validate --strict` 警告（建議改用 `./...` 相對路徑）；持久化資料目錄改用 `"$PLUGIN_DATA"`。
- **原生 JSON 契約重點（嚴格 camelCase protojson）**：
  - 未知頂層鍵會導致反序列化失敗。
  - **Fail-open 與 Fail-closed 差異**：使用者／工作區層級的 `PreToolUse` 遇到錯誤或非零結束碼採 **fail-open**（攔截必須 exit `0` 並輸出 `{"decision": "deny"}`；`decision` 支援 `allow` / `deny` / `ask` / `force_ask`，並支援 `permissionOverrides`、淺層合併 `overwrite` 與工具事件欄位 `toolCall.id`）；但組織強制 `PreToolUse`、沙盒拒絕與 MCP／SDK 政策掛鉤維持 **fail-closed**。
  - `PreInvocation`：**每次模型呼叫前**都會觸發（而非每則使用者訊息一次），每輪提醒須以 `invocationNum == 0` 節流；支援 `terminationBehavior: "terminate"`、`errorMessage`、`metadata.user_markdown`（`ephemeralMessage` 已棄用）。
  - `PostToolUse`：`CLI v1.5.22+ / App v2.38.0+` 起，`stdin` 傳入 `result`（多個 hook 串聯時會收到前一個 hook 以 `overwriteResult` 改寫後的結果），通用輸入亦包含 `rootConversationId`（註：`agy 1.6.2` 隨附離線 `hooks.md` 尚未同步更新此處）。
  - `Stop`：支援 `continuationActive` 避免重入無窮迴圈。

---

## 6. MCP 伺服器（`mcp_config.json`）與 Sidecars（`sidecars/`）

- **MCP 協定與命名空間**：
  - 僅支援 **Stdio** 與 **Streamable HTTP**（`url`／舊別名 `serverUrl`）；不支援舊版 HTTP+SSE（`/sse` 須以 `mcp-remote` 等工具橋接）。
  - 執行時期伺服器名稱加上命名空間 `<plugin-name>_<server-key>`；`1.5.25` 起驗證工具前綴 `mcp_<plugin>_<server>_` 上限（64 字元）。
  - 權限規則語法支援 `mcp(<server>/<tool>)`（`1.6.2`）；`Auto` 模式會自動核准標示 `readOnlyHint: true` 的非破壞性工具（`1.6.0`）；`agy acp` 預設採延遲載入（`1.5.26`）；可使用 `_meta: {"antigravity/alwaysLoad": true}` 強制預載（`1.3.3`）；支援互動式 MCP Apps（`ui://`）。
- **環境變數與 `cwd` 踩雷規則**：
  - **外掛 `mcp_config.json` 不會展開作業系統環境變數**：`${X}` 僅在 `X` 為 `${PLUGIN_ROOT}`、`${PLUGIN_DATA}` 或宣告於該伺服器 `variables` 陣列時才會替換，其餘字串會原樣字面傳入；stdio `env` 寫 `"X": "${X}"` 多餘且有害（伺服器本身會繼承環境變數）。
  - `cwd` **不做變數替換**，相對路徑會相對於外掛根目錄解析，建議寫為絕對路徑。
  - `headers` 自 `1.4.0` 起支援 `${VAR}`（須於 `variables` 宣告）。
  - 若宣告 `variables`，透過 CLI 安裝後外掛預設會停用，待使用者設定完變數後才啟用。
- **遠端 OAuth Callback URI**：
  - 本機介面（App、CLI、IDE 擴充套件）：`https://antigravity.google/oauth-callback`
  - Remote Agents：**`https://antigravity.google.com/oauth/callback`**（注意網域為 `.com`）
- **Sidecars 與 Scheduled Automations（排程自動化）**：
  - `sidecars/<name>/sidecar.json` 僅適用於 Antigravity App 全域外掛（工作區外掛與 CLI 不執行）；支援內建 `${HOME}` 變數。若宣告 `agent_permissions` 或 `arguments`，安裝後會先保持停用直到使用者完成權限審核。
  - 排程自動化（經 `/automation` 建立）存放於 `~/.gemini/config/sidecars/<id>/sidecar.json`，搭配 `"builtin": "schedule"`、`restart_policy: "always"` 與 `args: ["CRON_TZ=<IANA> <cron>", "agentapi", "new-conversation", "--", "<prompt>"]`（新建預設停用，支援 App 與 Remote Agents）。

---

## 7. 佈景主題（`themes/`）

- **Antigravity App（`v2.42.0+`）**：透過全域外掛內的 `themes/<theme-id>.json`（JSON / JSONC）與 `assets/` 打包淺／深色票、語法高亮與桌布，支援 `/theme` 建立與熱重載；`agy plugin validate --json` 已將 `themes` 列為第 7 類元件。
- **Antigravity CLI（`v1.6.0+`）**：於 `~/.gemini/antigravity-cli/themes/` 支援原生 JSON、Base16 / Base24 YAML、Ghostty、Windows Terminal JSON 與 iTerm2 `.itermcolors`，提供 `/theme import`、`/theme new`、`/theme delete` 與 `adaptive` 自動淺深色切換。

---

## 8. 探索位置與覆蓋優先順序（高 → 低）

1. **Repository Personal Folder**：儲存庫根目錄 `.gemini/config.json` 設定之 `personal_customization_dir`（例如 `"people/{user}"`）。
2. **工作區層級**（從當前目錄往上掃描至 Repo 根目錄，支援 `.jj` 非共置 Jujutsu 儲存庫偵測 `1.5.30`）：`.agents/`（亦相容 `.agent/`、`_agents/`、`_agent/`）。
3. **工作區宣告清單**：`.agents/skills.json`、`.agents/plugins.json`、`.agents/agents.json`、`.agents/rules.json`（工作區 `plugins.json` 與 `skills.json` 自 `1.5.2` 起禁止指向工作區／儲存庫外路徑）。
4. **全域層級**：`~/.gemini/config/`（優先於跨工具全域目錄 `~/.agents/skills/`；CLI 另會掃描 `~/.gemini/antigravity-cli/skills/` 與 `~/.gemini/skills/`）。
5. **內建客製化（Built-in）**。
6. **全域宣告清單**。

- **清單掃描與去重規則**：JSON 清單的目錄條目僅掃描單層，深層子目錄須透過 `include_only` / `exclude`（**純字面比對**，非正規表示式或萬用字元）指定；清單支援 `~/` 展開（`1.5.30`）與 Windows NTFS 目錄接合點（`1.6.2`）。規則採**累積去重**而非覆蓋。
