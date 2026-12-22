# antigravity-help

[English](README.md) | 繁體中文

**AGY Help Assistant** 是一個專為 Google Antigravity（AGY）全生態系與客製化體系設計的**純唯讀**說明助手外掛程式（Plugin），提供專屬代理（Agent）與技能（Skill）。

全面涵蓋 Google Antigravity 各大使用介面：Antigravity App、Antigravity Mobile（Android / iOS）、Antigravity CLI（`agy`）、IDE 擴充套件（VS Code、JetBrains、Visual Studio、Eclipse、Android Studio、Zed、Xcode、ACP）、Antigravity IDE 以及 Python SDK（`google-antigravity`），在背後嚴謹查核官方文件與本機實測狀態，對外直接給出清楚好懂的解答。

## 如何安裝

透過 Antigravity 命令列介面進行全域安裝：

```bash
agy plugin install https://github.com/AndyAWD/antigravity-help-agent
```

## 特色亮點

1. **答案優先、直接說人話**：跟隨提問語言回覆（中文預設台灣繁體與慣用技術用語），開頭直接給出結論、解法或操作步驟，不再把內部查核流程或冗長稽核術語塞進回答裡。
2. **背後實證查核、杜絕幻覺**：面對功能詢問、假設性 UI 畫面或指令語法驗證，先比對本機內建官方手冊、`antigravity.google` 即時文件（含 `.md` 鏡像與 JSON API）、官方 GitHub 與本機唯讀診斷結果，不盲目迎合也不猜測未定義行為。
3. **涵蓋四大高頻場景**：一次滿足產品功能問答、規格與 UI 行為驗證、客製化元件審查（`plugin.json`、`SKILL.md`、`agent.md`、`rules/`、`hooks.json`、`mcp_config.json`、`sidecars/`）以及本機環境排錯。
4. **漸進式揭露參考架構**：主檔 `agent.md` 與 `SKILL.md` 維持精簡省 token，官方文件索引、客製化檢查清單與唯讀診斷指令整理在 `skills/agy-help/references/` 按需載入。
5. **純唯讀安全顧問邊界**：採 `commandExecutionPolicy: sandbox` 與嚴格唯讀原則，絕不修改使用者檔案或自動執行變更狀態指令，改提供可直接複製套用的設定與建議指令。
6. **多元調度方式**：在任何對話透過 `/agy-help` 呼叫，或透過 `/agents`、`agy --agent agy-help` 切換為專屬主代理，也能作為背景子代理協助查核規格。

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

安裝並啟用後，可直接在對話中以自然語言發問，或透過以下方式明確觸發：

### 1. 說明助手技能（`/agy-help`）

```text
/agy-help
```

- **使用情境**：在任何對話中詢問 Antigravity 功能用法、驗證某個設定或 UI 行為是否存在、審查客製化元件檔案，或排查本機設定異常時。
- **運作流程**：
  1. 依提問類型按需讀取 `skills/agy-help/references/` 中對應的參考指南。
  2. 先向官方文件（本機內建手冊或 `antigravity.google`）與本機唯讀診斷工具查證事實。
  3. 開頭直接給出結論與做法，並在文末精簡附上參考依據與連結。

### 2. 專屬說明代理（`agy-help`）

```text
/agents
```

或直接從終端機啟動：

```bash
agy --agent agy-help
```

- **使用情境**：想在 CLI 或 Antigravity App 切換到專屬的純唯讀 Antigravity 技術顧問對話，或在多代理協作中委派子代理查核官方規格時。

## 使用範例

### 範例 1：驗證假想 UI 或指令行為

**提問**：
> 如果我同時裝了兩個都有 `commit` 技能的外掛，輸入 `/commit` 時選單會同時出現 `/plugin-a:commit` 和 `/plugin-b:commit` 讓我選嗎？

**新版直答風格**：
> 不會。Antigravity 的外掛技能斜線指令是直接使用 `/<skill-name>`（也就是 `/commit`），不會加上 `/<plugin>:<skill>` 前綴。當多個來源定義了同名技能時，載入優先權較高者會直接覆蓋較低者，因此選單中只會出現單一個 `/commit`。
>
> > "If there are naming conflicts (e.g., two skills with the same name), the higher-priority customization overrides the lower-priority one."
>
> **參考來源**：[Agent skills](https://antigravity.google/docs/skills)、[Plugins](https://antigravity.google/docs/plugins)

### 範例 2：審查外掛與客製化設定

**提問**：
> 幫我檢查目前的 `plugin.json` 和 `hooks.json` 有沒有違反 Antigravity 最新規範？

**新版直答風格**：
> 直接總結是否合規並列出優先修正項（例如 `displayName` 前後綴限制、`hooks.json` 須放在外掛根目錄而非 `hooks/`、或 `SKILL.md` 正文是否超過 24 KB 預載上限），並附上可直接複製修改的片段，不會動到你的檔案。

### 範例 3：排查本機外掛與技能載入異常

**提問**：
> 我用 CLI 裝了外掛，但裡面的技能和 MCP 工具都沒出現，幫我查一下原因。

**新版直答風格**：
> 透過唯讀指令（如 `agy plugin list --json`）與本機設定檢查找出實際原因（例如宣告了 MCP `variables` 導致安裝後預設停用、技能目錄深度超過一層、同名技能被覆蓋，或需要執行 `/skills reload`），並提供精確的後續處理指令。

## 驗證與測試

執行零相依性的 Node.js 驗證測試套件：

```bash
npm test
```

發佈前亦可使用 Antigravity CLI 進行嚴格格式驗證：

```bash
agy plugin validate --strict .
```

## 授權條款

本專案採用 MIT 授權條款釋出，詳情請參閱 [LICENSE](LICENSE) 檔案。
