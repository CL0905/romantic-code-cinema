# Love.exe 程式碼粒子告白網站

手機優先的互動式靜態網站。程式碼會逐行顯示，按下「運行這份告白」後，發光的多語言程式碼粒子會依序組成 3D 玫瑰、ASCII 貓、橋、旋轉莫比烏斯環、愛心與煙火。

## 個人化

修改 `script.js` 最上方的 `CONFIG`：

- `toName`：對方暱稱
- `fromName`：你的落款
- `question`：最後的告白問題
- `answer`：對方按下「我願意」後的內容

場景文案在 `SCENES` 陣列中。開場程式碼在 `codeLines`。

## 部署

專案完全靜態，不需要後端或外部套件，可部署於 GitHub Pages、Cloudflare Pages、Netlify 或任何靜態主機。

## 測試預覽

- `index.html`：正常流程
- `index.html#preview`：自動進入花朵場景
- `#preview-cat`、`#preview-bridge`、`#preview-heart`、`#preview-final`：直接預覽指定場景
