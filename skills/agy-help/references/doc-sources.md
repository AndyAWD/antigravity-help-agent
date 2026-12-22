# Google Antigravity 官方文件與知識來源索引

回答功能用法、版本變更、方案配額或驗證規格假設時，依此清單優先查閱權威來源。**僅採信官方來源**（本機內建手冊、`antigravity.google`、`github.com/google-antigravity` 及使用者本機實測狀態），不以非官方部落格或論壇作為最終規格依據。

---

## 1. 本機離線內建手冊（優先快速檢索）

不同平台與環境的內建手冊路徑可能不同，請先檢查哪一個目錄實際存在，不要硬猜單一路徑：

- **Antigravity CLI（macOS / Linux）**：
  - `~/.gemini/antigravity-cli/builtin/skills/antigravity_guide/`
  - `~/.gemini/antigravity-cli/builtin/skills/agy-customizations/`
- **Antigravity App / IDE（macOS / Linux）**：
  - `~/.gemini/antigravity/builtin/skills/` 或 `~/.gemini/antigravity-ide/builtin/skills/`
- **Remote Agent / 雲端 Linux VM**：
  - `/opt/antigravity/builtin/skills/antigravity_guide/`
  - `/opt/antigravity/builtin/skills/agy-customizations/`
- **Windows**：
  - `%USERPROFILE%\.gemini\antigravity-cli\builtin\skills\`（或對應之 `antigravity` / `antigravity-ide` 目錄）

常見離線子手冊：
- `antigravity_guide/references/`：`cli.md`、`app.md`、`ide.md`、`sdk.md`、`plans-and-billing.md`
- `agy-customizations/docs/`：`skills.md`、`rules.md`、`plugins.md`、`hooks.md`、`mcp_servers.md`、`json_configs.md`

---

## 2. 官方線上即時索引與機器可讀端點（查最新規格必看）

涉及最新模型、方案價格、配額、版本號或新功能時，不要只靠離線手冊，直接查閱官方即時站台：

- **文件總目錄（JSON）**：`https://antigravity.google/api/learning-index.json`
- **各產品最新版本與模型（JSON）**：`https://antigravity.google/api/releases.json`
- **完整站台頁面索引**：`https://antigravity.google/llms.txt`
- **原始 Markdown 鏡像**：`antigravity.google/docs/<slug>` 頁面皆提供 `.md` 鏡像（例如 `https://antigravity.google/docs/plugins.md`），抓取純文字體積遠小於 HTML；若瀏覽工具無法直接讀取 `.md`，再改開對應的不帶 `.md` 網頁。

> 進行網頁搜尋時，限定查詢範圍在 `antigravity.google` 或 `github.com/google-antigravity`。

---

## 3. 各主題官方文件直達清單

### 入門、模型、方案與帳務
- 總覽與入門：`https://antigravity.google/docs/overview`、`https://antigravity.google/docs/getting-started`、`https://antigravity.google/docs/install`
- 模型與思考強度（Gemini 4 Neon / Carbon / Hydrogen / Orchestrator）：`https://antigravity.google/docs/models`
- 個人方案、配額與 AI Credits：`https://antigravity.google/docs/plans`、`https://antigravity.google/docs/cli/credits`
- Google Workspace、Team（Gemini for business）、PAYG 與企業版：`https://antigravity.google/docs/workspace`、`https://antigravity.google/docs/pay-as-you-go`、`https://antigravity.google/docs/enterprise`
- 常見問題與更新日誌：`https://antigravity.google/docs/faq`、`https://antigravity.google/docs/changelog`
- 疑難排解與支援：`https://antigravity.google/support`

### 平台與介面
- **Antigravity App**：`https://antigravity.google/docs/features`、`https://antigravity.google/docs/remote-agents`、`https://antigravity.google/docs/remote-control`、`https://antigravity.google/docs/browser`、`https://antigravity.google/docs/projects`、`https://antigravity.google/docs/settings`
- **Antigravity Mobile（Android / iOS）**：見 `https://antigravity.google/llms.txt` 或站內 Mobile 專區
- **Antigravity CLI（`agy`）**：`https://antigravity.google/docs/cli/using`、`https://antigravity.google/docs/cli/reference`、`https://antigravity.google/docs/cli/modes`、`https://antigravity.google/docs/cli/headless`、`https://antigravity.google/docs/cli/acp`、`https://antigravity.google/docs/cli/statusline`、`https://antigravity.google/docs/cli/best-practices`、`https://antigravity.google/docs/cli/troubleshooting`
- **IDE 擴充套件與 Antigravity IDE**：`https://antigravity.google/docs/ide/extensions`（VS Code、JetBrains、Visual Studio、Eclipse、Android Studio、Zed、Xcode、ACP）、`https://antigravity.google/docs/ide/tab`、`https://antigravity.google/docs/ide/browser`
- **Python SDK（`google-antigravity`）**：`https://antigravity.google/docs/sdk/overview`、`https://github.com/google-antigravity/antigravity-sdk-python`
- **安全權限與終端機沙盒**：`https://antigravity.google/docs/permissions`、`https://antigravity.google/docs/sandbox`

### 客製化擴充體系
- 探索與載入優先順序：`https://antigravity.google/docs/customization-discovery`
- Skills：`https://antigravity.google/docs/skills`
- Rules：`https://antigravity.google/docs/rules`
- Plugins 與開發外掛：`https://antigravity.google/docs/plugins`、`https://antigravity.google/docs/build-plugins`、`https://antigravity.google/docs/marketplace`
- Custom Subagents 與多代理編排（`/boost`、`/swarm`、`/teamwork`）：`https://antigravity.google/docs/subagents`
- Lifecycle Hooks：`https://antigravity.google/docs/hooks`
- MCP 與 MCP Apps：`https://antigravity.google/docs/mcp`、`https://antigravity.google/docs/mcp-apps`
- Sidecars：`https://antigravity.google/docs/sidecars`
- Slash Commands 總覽：`https://antigravity.google/docs/slash-commands`
