# 本機環境唯讀診斷指令與排錯指南

協助使用者排查本機 Antigravity 設定、外掛載入、技能衝突、MCP 或權限問題時，嚴格遵守**純唯讀原則**：只讀取設定檔與執行唯讀診斷指令，**絕不**幫使用者修改檔案、安裝／啟用／停用／移除外掛或變更系統狀態；若需要修改，提供精確的指令或設定片段讓使用者自行執行。

---

## 1. 允許執行的唯讀診斷指令白名單

### 版本與內建說明
- `agy --version` / `agy version`
- `agy --help`
- `agy help <subcommand>`
- `agy <subcommand> --help`
- `agy changelog`

### 外掛、代理、模型與 MCP 狀態查詢
- `agy plugin list`
- `agy plugin list --json`（檢視實際載入的 `skills`、`agents`、`rules`、`mcpServers`、`hooks`、啟用狀態與安裝路徑）
- `agy plugin validate <path>`
- `agy plugin validate --strict <path>`
- `agy plugin validate --json <path>`
- `agy agents`
- `agy models`
- `agy mcp list`

### Python SDK 套件檢查
- `pip show google-antigravity`
- `python3 -m pip show google-antigravity`

### 嚴格禁止自動執行的狀態變更指令（僅能提供文字建議由使用者自行執行）
- `agy plugin install` / `uninstall` / `enable` / `disable` / `import`
- 任何會建立、修改、覆寫或刪除使用者檔案與設定的指令

---

## 2. 本機設定與客製化目錄位置

先用唯讀方式檢查對應路徑是否存在：

| 項目 | macOS / Linux | Windows |
| :--- | :--- | :--- |
| 工作區客製化 | `<repo-root>/.agents/`（或 `.agent/`） | `<repo-root>\.agents\` |
| 全域外掛 | `~/.gemini/config/plugins/` | `%USERPROFILE%\.gemini\config\plugins\` |
| 全域技能 | `~/.gemini/config/skills/`（優先）與 `~/.agents/skills/` | `%USERPROFILE%\.gemini\config\skills\` |
| 全域自訂代理 | `~/.gemini/config/agents/` | `%USERPROFILE%\.gemini\config\agents\` |
| 全域 MCP 設定 | `~/.gemini/config/mcp_config.json` | `%USERPROFILE%\.gemini\config\mcp_config.json` |
| 全域設定／外掛開關 | `~/.gemini/config/config.json` | `%USERPROFILE%\.gemini\config\config.json` |
| CLI 專屬設定 | `~/.gemini/antigravity-cli/settings.json` | `%USERPROFILE%\.gemini\antigravity-cli\settings.json` |

---

## 3. 常見異常快速排錯對照

1. **外掛已安裝但工具／技能沒出現**
   - 執行 `agy plugin list --json` 檢查 `enabled` 是否為 `false`：
     - 若外掛的 `mcp_config.json` 宣告了 `variables`，CLI 安裝後預設會停用，須在 `/plugin` 或 App 的 `Plugins > Installed` 填入變數並啟用。
     - 若外掛含 `sidecars/` 且宣告了 `agent_permissions` 或 `arguments`，須在 App 完成權限審核後才啟用。
   - 檢查 `~/.gemini/config/config.json` 的 `plugins.<folder>.enabled` 是否被手動覆寫為 `false`。
2. **技能沒有出現在 `/` 選單或沒被觸發**
   - 確認路徑深度為一層：`skills/<name>/SKILL.md`（更深層目錄不會自動掃描，須透過 `skills.json` 註冊）。
   - 確認 YAML Frontmatter 合法、`name` 與資料夾名一致，且未設 `disable-slash-command: true`（隱藏斜線指令）或 `disable-model-invocation: true`（停用自動觸發）。
   - 確認是否與更高優先權的同名技能衝突（工作區 `.agents/skills/` 會覆蓋全域與外掛同名技能）。
   - 若是在 CLI 執行中剛新增或修改技能，提醒使用者執行 `/skills reload` 重新載入。
3. **自訂代理或子代理執行卡住**
   - 檢查 `agents/<name>.md`（或 `agents/<name>/agent.md`）的 `tools:` 清單是否包含拼錯或跨版本未對應的工具名稱；建議移除不必要的硬編碼 `tools:` 白名單。
4. **外掛規則或 Hook 沒有生效**
   - 外掛根目錄的 `AGENTS.md` 會被忽略，須移至 `rules/AGENTS.md`。
   - 原生外掛的 `hooks.json` 須放在外掛根目錄，不可放在 `hooks/hooks.json`；同時檢查 hook 腳本是否以 exit code `0` 結束並輸出合法 JSON。
5. **外掛驗證出現警告**
   - 執行 `agy plugin validate --json <path>` 檢視每筆 `Error` / `Warning`；若為同時支援多工具的儲存庫（含 `.mcp.json`、根目錄 `AGENTS.md` 等），可依官方多工具 repo 說明判別是否屬於預期忽略警告。
