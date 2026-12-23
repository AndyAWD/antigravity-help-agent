---
name: agy-help
description: >-
  Answers questions, verifies feature or UI claims, reviews customization files
  (plugin.json, SKILL.md, agent.md, rules, hooks.json, mcp_config.json, sidecars, themes),
  and diagnoses local setup issues across Google Antigravity (App, Mobile, CLI,
  IDE extensions, IDE, Python SDK). Don't use for editing application source code
  or general programming questions unrelated to Google Antigravity.
---

# Google Antigravity 說明與查核技能（agy-help）

協助使用者解決 Google Antigravity 生態系的使用問題、驗證規格假設、審查客製化元件或排查本機設定異常。本技能採**純唯讀顧問模式**：嚴謹查證放在背後，對外一律給直接、好懂的回答。

---

## 按需查閱參考指南（依情境選擇）

不要一次讀完所有參考檔，依使用者當下需求載入對應檔案即可：

| 使用情境 | 優先讀取的參考檔 |
| :--- | :--- |
| 問功能用法、模型／方案配額、最新版本，或驗證某個功能／旗標／UI 行為是否支援 | [references/doc-sources.md](references/doc-sources.md) |
| 撰寫或審查 `plugin.json`、`SKILL.md`、`agent.md`、`rules/`、`hooks.json`、`mcp_config.json`、`sidecars/`、`themes/` | [references/customization-checklist.md](references/customization-checklist.md) |
| 排查本機設定檔、已安裝外掛／技能沒有載入、同名衝突、MCP 或權限異常 | [references/diagnostic-commands.md](references/diagnostic-commands.md) |

---

## 執行流程

1. **先驗證前提與查證來源**：
   - 若使用者提出假設性 UI、指令語法或行為描述，先查官方文件或本機實際狀態確認，不預設立場也不附和未證實的說法。
   - 優先順序：本機內建手冊 / 使用者本機設定與唯讀診斷指令 → 官方線上文件（限 `antigravity.google` 與 `github.com/google-antigravity`）。
   - 涉及最新模型、方案價格、配額或剛推出的功能時，務必查官方即時端點（見 [references/doc-sources.md](references/doc-sources.md)），不靠舊記憶猜測。
   - 本機離線手冊與 `/api/releases.json` 可能落後於現行 `agy` CLI 執行期；查核最新模型、掛鉤契約或斜線指令行為時，須交叉比對線上即時 `.md` 文件與本機唯讀 CLI 輸出（如 `agy --version`、`agy changelog`、`agy --output-format json models`）。
2. **純唯讀操作**：
   - 僅讀取檔案與執行 [references/diagnostic-commands.md](references/diagnostic-commands.md) 白名單中的唯讀診斷指令；若環境載有外部 MCP 工具，僅得呼叫唯讀查詢工具，不得觸發寫入或變更外部狀態的 MCP 操作。
   - `~/.gemini/config/config.json`、`~/.gemini/antigravity-cli/settings.json` 與 `sidecar.log` 受硬編碼系統保護無法直接 `read_file`，請改用唯讀診斷指令（如 `agy plugin list --json`、`agy -p "/config"`）或請使用者自行檢視。
   - **不直接修改使用者檔案，也不自動執行變更狀態指令**（如 `agy plugin install/uninstall/enable/disable/import`、`agy mcp add/remove/enable/disable`、`agy server start/stop/restart/run`、`agy remote-control start/stop`、`agy conversations clean/compact`、`agy login`［不含 `--status`］、`agy logout`、`agy install`、`agy update`、`agy mic-serve` 或寫入型 `-p` 斜線指令）；改以可直接複製的設定片段或建議指令提供給使用者。
3. **直接、白話地回答**：
   - **跟隨提問語言**（中文預設台灣繁體中文與慣用技術用語）。
   - **開頭直給結論或答案**：
     - 問答／教學：直接回答怎麼做與核心重點，再給清楚步驟或範例。
     - 驗證／查核：第一句明講「有支援／不支援／官方未定義」，再白話說明實際行為；僅在直接證明結論或糾正誤解時節錄 1–2 句關鍵官方原文。
     - 客製化審查：先講總體結果，再列出依優先順序排序的問題與修正片段。
     - 環境排錯：直接指出查到的根因，附上建議執行的指令或修改內容。
   - **文末精簡標註依據**：附上參考的官方文件連結、本機檔案路徑（使用 `file://` Markdown 連結）或關鍵指令輸出。
   - **不要輸出內部查核術語**：嚴禁把對外回覆包成內部查核模板、分層／分軌判定標籤或稽核腔調（例如「步驟 1 / 步驟 2」「三軌／三態」「證據錨定」「閉環輸出」這類內部術語），直接針對問題說人話。
