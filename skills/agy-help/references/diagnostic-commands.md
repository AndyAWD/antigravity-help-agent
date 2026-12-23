# 本機環境唯讀診斷指令與排錯指南

協助使用者排查本機 Antigravity 設定、外掛載入、技能衝突、MCP 或權限問題時，嚴格遵守**純唯讀原則**：只讀取允許存取的設定檔與執行唯讀診斷指令，**絕不**幫使用者修改檔案、安裝／啟用／停用／移除外掛或變更系統狀態；若需要修改，提供精確的指令或設定片段讓使用者自行執行。

---

## 1. 允許執行的唯讀診斷指令白名單

### 版本與內建說明
- `agy --version`（**注意**：`agy version` 子指令不存在，實測回傳退出碼 `2`）
- `agy --help`
- `agy help <subcommand>`（例外：`agy help update` 退出碼 `2`、`agy help help` 退出碼 `1`）
- `agy <subcommand> --help`（例外：`agy update --help` 退出碼 `2`；`agy plugin` 下僅 `agy plugin --help` 與 `agy plugin validate --help` 可用，`agy plugin list --help` 會以退出碼 `1` 失敗，切勿對 `install` / `uninstall` / `enable` / `disable` / `import` 傳 `--help`）
- `agy changelog`

### 外掛、代理、模型、帳號、伺服器與 MCP 狀態查詢
- `agy plugin list`
- `agy plugin list --json`（檢視實際載入的 `skills`、`agents`、`rules`、`mcpServers`、`hooks`、啟用狀態與安裝路徑）
- `agy plugin validate <target>` / `--strict` / `--json`（`target` 支援本機目錄、`plugin.json`、`.zip` 檔案或 `https://` URL、GitHub 儲存庫／子目錄 URL 與 `marketplace.json`）
- `agy agents`、`agy --output-format json agents`
- `agy models`、`agy --output-format json models`
- `agy login --status`
- `agy usage`、`agy usage --json`
- `agy server status`
- `agy remote-control status`
- `agy conversations list`
- `agy mcp list`（僅列出獨立 `~/.gemini/config/mcp_config.json`；查外掛 MCP 須看 `agy plugin list --json`）

> **全域旗標位置**：`--output-format json` 必須置於子命令**之前**（例如 `agy --output-format json agents`、`agy --output-format json models`）；置於子命令之後（如 `agy agents --output-format json`）會以退出碼 `1` 失敗（`flags provided but not defined: -output-format`）。

> **終端機沙盒防誤判提示（`commandExecutionPolicy: sandbox`）**：在預設沙盒下，`agy --version`、`agy server status`、`agy remote-control status`、`agy plugin validate <工作區路徑>` 可直接成功；但需讀取 `~/.gemini/` 或 `installation_id` 的指令（`agy login --status`、`agy usage --json`、`agy conversations list`、`agy mcp list`、`agy -p "/..."`）會回傳 `operation not permitted`（退出碼 `1`）。這代表沙盒邊界阻擋存取，**不可誤判為使用者本機 `~/.gemini` 權限損壞**；應改以非沙盒授權重跑，或請使用者直接於本機終端機執行。

### 零配額列印模式唯讀查詢（不建對話、消耗 0 tokens）
- `agy -p "/help" --output-format json`
- `agy -p "/skills" --output-format json`
- `agy -p "/hooks" --output-format json`
- `agy -p "/agents" --output-format json`
- `agy -p "/model" --output-format json`
- `agy -p "/plugin list" --output-format json`
- `agy -p "/config"`
- `agy -p "/permissions"`
- `agy -p "/usage"`

### Python SDK 套件檢查
- `pip show google-antigravity`
- `python3 -m pip show google-antigravity`

### 嚴格禁止自動執行的狀態變更指令（僅能提供文字建議由使用者自行執行）
- `agy plugin install` / `uninstall` / `enable` / `disable` / `import`
- `agy mcp add` / `remove` / `enable` / `disable`
- `agy server start` / `stop` / `restart` / `run`
- `agy remote-control start` / `stop` / `pair` / `unpair`
- `agy conversations clean` / `compact`
- `agy login`（不含 `--status`）、`agy logout`、`agy install`、`agy update`、`agy mic-serve`
- 具寫入參數的列印模式斜線指令：`agy -p "/plugin install|uninstall|enable|disable ..."`、`agy -p "/model <name>"`、`agy -p "/effort <level>"`
- 任何會建立、修改、覆寫或刪除使用者檔案與設定的指令

---

## 2. 本機設定與客製化目錄位置

> **硬編碼保護邊界**：實測 `agy 1.6.2` 會拒絕 `read_file` 直接讀取 `~/.gemini/config/config.json`、`~/.gemini/antigravity-cli/settings.json` 與 `<appDataDir>/sidecar_data/<sidecar-id>/logs/sidecar.log`（回傳 `Matches hardcoded system protection boundary rule.`）。遇到這些檔案請改用唯讀 CLI（`agy plugin list --json`、`agy -p "/plugin list" --output-format json`、`agy -p "/config"`）、唯讀 Language Server 遠端程序呼叫（`GetSidecars` / `GetSidecarLogs`），或請使用者自行檢視內容。

| 項目 | macOS / Linux | Windows | `read_file` 存取等級 |
| :--- | :--- | :--- | :--- |
| 工作區客製化 | `<repo-root>/.agents/`（亦相容 `.agent/`、`_agents/`、`_agent/`） | `<repo-root>\.agents\` | 可直接讀取 |
| 全域外掛 | `~/.gemini/config/plugins/` | `%USERPROFILE%\.gemini\config\plugins\` | 可直接讀取 |
| 全域技能 | `~/.gemini/config/skills/`、`~/.agents/skills/`、`~/.gemini/antigravity-cli/skills/`、`~/.gemini/skills/` | `%USERPROFILE%\.gemini\config\skills\` | 工作區外可能需授權 |
| 全域自訂代理 | `~/.gemini/config/agents/` | `%USERPROFILE%\.gemini\config\agents\` | 工作區外可能需授權 |
| 全域規則 | `~/.gemini/config/rules/`、`~/.gemini/AGENTS.md`、`~/.gemini/GEMINI.md` | `%USERPROFILE%\.gemini\config\rules\` | 工作區外可能需授權 |
| 全域掛鉤 | `~/.gemini/config/hooks.json`（工作區：`<repo-root>/.agents/hooks.json`） | `%USERPROFILE%\.gemini\config\hooks.json` | 工作區外需使用者授權 |
| 全域 MCP 設定 | `~/.gemini/config/mcp_config.json` | `%USERPROFILE%\.gemini\config\mcp_config.json` | 工作區外需使用者授權 |
| 全域 Sidecars／自動化 | `~/.gemini/config/sidecars/` | `%USERPROFILE%\.gemini\config\sidecars\` | 工作區外需使用者授權 |
| 外掛持久化資料 | `~/.gemini/config/plugin_data/`（`PLUGIN_DATA`） | `%USERPROFILE%\.gemini\config\plugin_data\` | 工作區外需使用者授權 |
| 專案覆寫設定 | `~/.gemini/config/projects/`（優先於 `settings.json`） | `%USERPROFILE%\.gemini\config\projects\` | 工作區外需使用者授權 |
| CLI 佈景主題 | `~/.gemini/antigravity-cli/themes/` | `%USERPROFILE%\.gemini\antigravity-cli\themes\` | 工作區外需使用者授權 |
| CLI 快捷鍵 | `~/.gemini/antigravity-cli/keybindings.json` | `%USERPROFILE%\.gemini\antigravity-cli\keybindings.json` | 工作區外需使用者授權 |
| CLI 對話記錄與快取 | `~/.gemini/antigravity-cli/conversations/`、`.../cache/projects.json` | `%USERPROFILE%\.gemini\antigravity-cli\conversations\` | 工作區外需使用者授權 |
| 企業管理設定 | 企業行動裝置管理（MDM）`admin_settings.json` | 同左 | 系統管理控管 |
| 全域設定／外掛開關 | `~/.gemini/config/config.json` | `%USERPROFILE%\.gemini\config\config.json` | **硬編碼禁止讀取**（改用 `agy plugin list --json` 或請使用者自行檢查） |
| CLI 專屬設定 | `~/.gemini/antigravity-cli/settings.json` | `%USERPROFILE%\.gemini\antigravity-cli\settings.json` | **硬編碼禁止讀取**（改用 `agy -p "/config"` 或請使用者自行檢查） |
| Sidecar 日誌 | `<appDataDir>/sidecar_data/<id>/logs/sidecar.log` | 同左 | **硬編碼禁止讀取**（改用 Language Server `GetSidecarLogs` 或請使用者自行檢查） |

---

## 3. 常見異常快速排錯對照

1. **外掛已安裝但工具／技能沒出現**
   - 執行 `agy plugin list --json`（或 `agy -p "/plugin list" --output-format json`）檢查 `enabled` 是否為 `false`：
     - **`needs setup`**：外掛 `mcp_config.json` 宣告了 `variables`，CLI 安裝後預設會停用，須在 `/plugin` 或 App 的 `Plugins > Installed` 填入變數並啟用。
     - **`needs review`（`1.6.2`）**：外掛包含 `hooks.json` 且尚未通過審查，須完成審查後才會啟用。
     - **`needs sign-in`**：夥伴外掛或 OAuth 伺服器尚未登入驗證。
     - **Sidecar 權限未審核**：若含 `sidecars/` 且宣告了 `agent_permissions` 或 `arguments`，須在 App 完成權限審核後才啟用。
     - **`disabled by admin`**：受企業管理員 `pluginControls.pluginsDisabled` 停用（僅影響非內建外掛）。
   - 請使用者自行確認 `~/.gemini/config/config.json` 的 `plugins.<folder>.enabled` 是否被手動覆寫為 `false`（代理不可直接 `read_file`）。
2. **技能沒有出現在 `/` 選單或沒被觸發**
   - 確認路徑深度為一層：`skills/<name>/SKILL.md`（更深層目錄不會自動掃描，須透過 `skills.json` 註冊）。
   - 確認 YAML Frontmatter 合法、`name` 與資料夾名一致，且未設 `disable-slash-command: true`（隱藏斜線指令）或 `disable-model-invocation: true`（停用自動觸發）。
   - **區分碰撞規則**：獨立技能共用 `/<skill-name>`，同名時由高優先權覆蓋；`agy CLI 1.2.7+ / 1.6.2` 的外掛技能在 `/skills` 會註冊為 `/<plugin>:<skill>`，不同外掛的同名技能會並存不會互相覆蓋。
   - 若是在 CLI 執行中剛新增或修改技能，提醒使用者執行 `/skills reload` 重新載入。
3. **自訂代理缺少指令能力或執行卡住**
   - 檢查 `agents/<name>.md`（或 `agents/<name>/agent.md`）是否**省略了 `tools:`**：省略時在 `agy 1.6.2` 只會拿到精簡唯讀預設集（不含 `run_command` 與寫入工具），需要該工具時須顯式宣告。
   - 檢查 `tools:` 清單是否包含拼錯、跨版本未對應或已退役的舊搜尋工具（如 `find_by_name`、`grep_search`、`list_dir`），避免觸發子代理執行卡住。
4. **外掛規則或 Hook 沒有生效**
   - 外掛根目錄的 `AGENTS.md` 會被忽略，須移至 `rules/AGENTS.md`。
   - 原生外掛的 `hooks.json` 須放在外掛根目錄，不可放在 `hooks/hooks.json`；檢查 hook 腳本是否以 exit code `0` 結束、輸出合法 camelCase JSON（無未知頂層鍵），且確認未使用已警告的 `$PLUGIN_ROOT`（改用相對路徑）。
5. **MCP 伺服器連不上或缺少環境變數**
   - `agy mcp list` 僅列出獨立 `~/.gemini/config/mcp_config.json`，查外掛 MCP 請用 `agy plugin list --json`。
   - 確認遠端伺服器為 Streamable HTTP（不支援舊版 HTTP+SSE），且外掛 `mcp_config.json` **不會展開作業系統環境變數**（`${X}` 須宣告在 `variables` 或使用 `${PLUGIN_ROOT}` / `${PLUGIN_DATA}`）。
6. **權限、模式與 CLI `1.6.x` 常見環境差異**
   - **權限優先順序**：`Deny > Ask > Allow`（`1.6.2` 起 `allow` 不再覆蓋 `ask`）；`strict` 權限模式會覆蓋 `auto` / `accept-edits`。
   - **執行模式標籤**：`/config` `Agent Mode` 的 `default` 改標為 `request review`（預設執行模式為 `auto`）；`unsandboxed(...)` 已棄用，改用 `command(...)`。
   - **Shared Server 與 Web UI**：Shared Server 預設 `off`（須設 `attach` / `auto-start` 或加 `--server`）；`agy --hub` 預設埠為 `4400`。
   - **終端機圖形環境變數**：自 `1.5.25` 起一律使用 **`AGY_CLI_GRAPHICS`**（舊名稱已不再讀取）。
7. **外掛驗證出現警告**
   - 執行 `agy plugin validate --strict --json <target>` 檢視每筆 `Error` / `Warning`；若為同時支援多工具的儲存庫（含 `.mcp.json`、根目錄 `AGENTS.md` 等），可依官方多工具 repo 說明判別是否屬於預期忽略警告。
