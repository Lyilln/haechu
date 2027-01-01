# HAECHU 開發須知

- 原始碼在 `src/`：`src/index.html`（外殼）、`src/css/*.css`、`src/js/*.js`（照檔名數字順序合併）。
- **不要直接改** 根目錄的 `index.html`、`app.js`、`app.css`、`version.txt` 、`pk/`、`pkc*.css`：它們是 `python3 build.py` 產生的（12/15 起 App 實際載入的是 `pk/j*.js` 和根目錄 `pkc*.css` 分包（CSS 必須留在根目錄，不然 url(co/...) 圖片路徑會壞），改哪包只重下哪包；`app.js` 留著當備用）。
- 改完 `src/` → `python3 build.py` → `node --check app.js` → 測試 → commit。
- `src/js/*.js` 執行時是合成一個 `app.js` 載入的（共用同一個全域），所以檔案之間可以互相呼叫；拆檔只是為了好改。
- `sw.js`：只做推播（不攔任何網路請求；11/11 攔請求會讓 iPhone 的圖片變成每次重新下載）。
- 只改到管理員端的東西（說明文字、後台畫面）→ 用 `python3 build.py --quiet`：不跳全站「有新版本」提示，大家下次回到 App 時安靜換新。
- 有會員用 iPhone 7 Plus（iOS 15.8，Safari 15）：**不要用** 正規式的 `(?<=` `(?<!`、`structuredClone`、`.findLast`、`.toSorted` 這類 Safari 16 以後才有的寫法，會整支 App 白畫面。改完可以 `grep -c "(?<[=!]" app.js` 確認是 0。
- **每次更新都要顧 iPhone 7（iOS 15.8）**：build.py 會擋 iOS 15 看不懂的 JS、自動補 `-webkit-` 前綴、把 `color-mix()` 整理給 `cmxPoly()` 在舊手機上算成 rgba。新增 CSS 時避免 iOS 16 以後才有的東西（`@container`、CSS 巢狀 `&`、`light-dark()`、`@layer`）；測試可在頁面設 `window.__cmxForce=1; cmxPoly()` 模擬舊手機。
- **更新絕不能動到大家已經有的資料**（12/15 她的要求：用掉的抽卡券一更新又回來）：
  - 一次性修正／搬資料：「做過了」的記號要存在會同步的帳號資料裡（不能只存在這支手機的 localStorage），而且要寫明到哪天為止，過了就不再跑。
  - 只能「補」不能「蓋」：不能把已用掉、已領過、已花掉的東西改回去，也不能把別人改過的值改成預設值。
  - 修舊 bug 時只處理確定受影響的那幾筆；不確定就做成後台按鈕讓管理員自己按，不要開 App 就自動跑。
- **預覽、試玩、還沒開放的東西一律開給全部管理員**（1/1 她的要求：不能只開給她）：用 `admSee()`，不要用 `isHussey()` 或 `==="husay"` 當開關。
