# antigravity-help

[English](README.md) | 繁體中文

**AGY Help Assistant** 是一個專為 Google Antigravity（AGY）全生態系與客製化體系設計的**純唯讀**說明助手外掛程式（Plugin），提供專屬代理（Agent）與技能（Skill）。

全面涵蓋 Google Antigravity 各大使用介面：Antigravity App（Antigravity 2.0 桌面應用程式）、Antigravity Mobile（Android / iOS / iPadOS）、Antigravity 命令列介面（Command-Line Interface）（`agy`）、整合開發環境（Integrated Development Environment）擴充套件（VS Code、JetBrains、Visual Studio、Eclipse、Android Studio、Zed、Xcode、ACP）、Antigravity IDE 以及 Python SDK（`google-antigravity`），在背後嚴謹查核官方文件與本機實測狀態，對外直接給出清楚好懂的解答。

## 如何安裝

透過 Antigravity 命令列介面進行全域安裝：

```bash
agy plugin install https://github.com/AndyAWD/antigravity-help-agent
```

## 特色亮點

1. **答案優先、直接說人話**：跟隨提問語言回覆（中文預設台灣繁體與慣用技術用語），開頭直接給出結論、解法或操作步驟，不再把內部查核流程或制式稽核術語塞進回答裡。
2. **背後實證查核、杜絕幻覺**：面對功能詢問、假設性使用者介面（User Interface）畫面或指令語法驗證，先比對本機內建官方手冊、`antigravity.google` 即時文件（含 `.md` 鏡像與 JSON 應用程式介面（Application Programming Interface））、官方 GitHub 與本機唯讀診斷結果，不盲目迎合也不猜測未定義行為。
3. **涵蓋 4 大核心場景**：一次滿足產品功能問答、規格與使用者介面行為驗證、客製化元件審查（`plugin.json`、`SKILL.md`、`agent.md`、`rules/`、`hooks.json`、`mcp_config.json`、`sidecars/`、`themes/`）以及本機環境排錯。
4. **漸進式揭露參考架構**：主檔 `agent.md` 與 `SKILL.md` 維持精簡（主檔控制在 500 行與 24,000 bytes 預載上限內），官方文件索引、客製化檢查清單與唯讀診斷指令整理在 `skills/agy-help/references/` 按需載入。
5. **純唯讀安全顧問邊界**：於 `agent.md` 顯式鎖定 5 項原生唯讀工具（`read_file`、`run_command`、`manage_task`、`search_web`、`send_message`，不含 `write_file`/`edit_file`），並設 `inheritMcp: false` 於工具層硬性移除 `call_mcp_tool`（實測 `agy 1.6.2` 僅保留唯讀的 `list_resources` / `read_resource`），徹底隔絕檔案寫入與外部寫入型 MCP 呼叫，搭配 `commandExecutionPolicy: sandbox` 與嚴格唯讀規範。
6. **多元調度方式與內建互補定位**：在 `agy CLI 1.6.2+` 透過 `/antigravity-help:agy-help` 呼叫（線上文件仍簡稱 `/agy-help`），或透過 `/agents`、`agy --agent agy-help` 切換為專屬主代理與背景子代理。相較於內建 `/antigravity-guide` 與 `/agy-customizations`，本外掛額外提供純唯讀工具鎖定邊界、反盲目迎合查證紀律與本機 CLI 唯讀排錯指引。

## 如何管理與切換外掛程式

• 列出已安裝外掛：

  ```bash
  agy plugin list
  ```

• 啟用外掛：

  ```bash
  agy plugin enable antigravity-help
  ```

• 停用外掛：

  ```bash
  agy plugin disable antigravity-help
  ```

• 移除外掛：

  ```bash
  agy plugin uninstall antigravity-help
  ```

## 專案資料夾目錄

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

## 指令功能說明

安裝並啟用後，可直接在對話中以自然語言發問，或透過斜線指令（Slash Command）明確觸發：

### 1. 說明助手技能（`/antigravity-help:agy-help`）

```text
/antigravity-help:agy-help
```

*（註：`agy CLI 1.2.7+ / 1.6.2` 實測會為外掛技能加上 `<plugin>:<skill>` 前綴；官方線上文件目前仍寫無前綴 `/agy-help`。）*

- **使用情境**：在任何對話中詢問 Antigravity 功能用法、驗證某個設定或 UI 行為是否存在、審查客製化元件檔案，或排查本機設定異常時。
- **運作流程**：
  1. 依提問類型從已安裝外掛的 `references/` 目錄（本專案內位於 `skills/agy-help/references/`）動態定位並按需讀取對應的參考指南。
  2. 先向官方文件（本機內建手冊或 `antigravity.google`）與本機唯讀診斷工具查證事實。
  3. 開頭直接給出結論與做法，並在文末精簡附上參考依據與連結。
- **參數與範例**：
```text
/antigravity-help:agy-help 幫我檢查目前的 plugin.json 和 hooks.json 是否符合 agy 1.6.2 規範
```

### 2. 專屬說明代理（`agy-help`）

```text
/agents
```

或直接從終端機啟動：

```bash
agy --agent agy-help
```

- **使用情境**：想在命令列介面或 Antigravity App 切換到專屬的純唯讀 Antigravity 技術顧問對話，或在多代理協作中委派子代理查核官方規格時。
- **運作流程**：
  1. 以顯式宣告的 5 項原生唯讀工具（`read_file`、`run_command`、`manage_task`、`search_web`、`send_message`）、`inheritMcp: false`（移除 `call_mcp_tool`）與 `commandExecutionPolicy: sandbox` 運作。
  2. 優先從系統提示 `<skills>` 動態定位參考指南，若遭截斷則回退查詢 `agy plugin list --json` 或預設全域安裝路徑。
- **參數與範例**：
```bash
agy --agent agy-help -p "排查已安裝外掛的技能沒有出現的原因"
```

## 使用範例

### 範例 1：驗證假想使用者介面或指令行為

**提問**：
> 如果我同時裝了兩個都有 `commit` 技能的外掛，輸入 `/commit` 時選單會同時出現 `/plugin-a:commit` 和 `/plugin-b:commit` 讓我選嗎？

**預期回覆風格**：
> 在 `agy CLI 1.2.7+ / 1.6.2` 中，**會**。CLI 實作會為外掛技能加上外掛前綴，讓 `/plugin-a:commit` 與 `/plugin-b:commit` 同時並存於 `/skills` 而不會互相覆蓋；只有獨立／內建技能使用無前綴 `/<skill-name>`（同名時依優先順序覆蓋）。需留意官方線上文件（`docs/slash-commands` 與 `docs/plugins`）目前尚未同步此 CLI 實作差異，仍寫成不帶前綴的 `/<skill-name>`。
>
> **參考來源**：`agy -p "/skills" --output-format json`、`agy changelog`（`1.2.7` / `1.5.17`）、[Agent skills](https://antigravity.google/docs/skills)、[Slash commands](https://antigravity.google/docs/slash-commands)

### 範例 2：審查外掛與客製化設定

**提問**：
> 幫我檢查目前的 `plugin.json` 和 `hooks.json` 有沒有違反 Antigravity 最新規範？

**預期回覆風格**：
> 直接總結是否合規並列出優先修正項（例如 `displayName` 前後綴限制、`hooks.json` 須放在外掛根目錄而非 `hooks/`、或 `SKILL.md` 正文是否超過 24 KB 預載上限），並附上可直接複製修改的片段，不會動到你的檔案。

### 範例 3：排查本機外掛與技能載入異常

**提問**：
> 我用 CLI 裝了外掛，但裡面的技能和 MCP 工具都沒出現，幫我查一下原因。

**預期回覆風格**：
> 透過唯讀 CLI 診斷（`agy plugin list --json`、`agy -p "/skills" --output-format json`）找出實際原因（例如 MCP `variables` 未設定的 `needs setup`、`1.6.2` 含未審 `hooks.json` 的 `needs review`、技能目錄深度超過一層，或需要執行 `/skills reload`），並提供精確的後續處理指令，不會嘗試直接讀取受硬編碼保護的 `config.json`。

## 驗證與測試

執行零相依性的 Node.js 驗證測試套件：

```bash
npm test
```

發布前亦可使用 Antigravity 命令列介面進行嚴格格式驗證：

```bash
agy plugin validate --strict .
```

## 授權條款

本專案採用 MIT 授權條款釋出，詳情請參閱 [LICENSE](LICENSE) 檔案。
