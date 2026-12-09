# 夜更偵探社｜可疑字詞解謎

一個以繁體中文、廣東話語境短篇案件為核心的文字偵探遊戲。玩家閱讀每宗案件，點擊覺得可疑的字詞，找出謊話並解鎖下一宗案件。

## 功能

- 1,000 宗 JSON 案件，集中放在 `client/public/levels.json`
- 點擊可疑字詞；選錯會即時提示，選對會逐步標記
- 破解後顯示推理解釋與案件結論
- 案件庫、解鎖進度、本機 localStorage 保存遊玩紀錄
- 自動保存目前關卡、已選線索、提示狀態和案件庫頁碼，重新整理後可繼續遊玩
- 響應式介面，支援手機和桌面瀏覽

## 本地開發

```bash
pnpm install
pnpm dev:static
```

開啟 `http://localhost:3000`。

## 修改案件

案件由 `scripts/generate_levels.py` 生成。如需批量修改內容，編輯生成器後執行：

```bash
python3 scripts/generate_levels.py
```

## 建置

```bash
pnpm build:static
```

輸出在 `dist/`，可部署到 GitHub Pages、Netlify 或其他靜態主機。

## 部署到 GitHub Pages

專案已附上 `.github/workflows/deploy-pages.yml`。將整個專案推到 GitHub 的 `main` 分支後，GitHub Actions 會自動建置並部署。

1. 在 GitHub 建立一個新 repository，例如 `detective-mystery`。建議設為 **Public**，方便朋友直接開啟。
2. 在專案資料夾執行：

```bash
git init
git add .
git commit -m "Build detective mystery game"
git branch -M main
git remote add origin https://github.com/你的帳號/detective-mystery.git
git push -u origin main
```

3. 到 repository 的 **Settings → Pages**，在 **Build and deployment → Source** 選 **GitHub Actions**。
4. 到 **Actions** 查看 `Deploy detective game to GitHub Pages`。完成後，網址通常是：

```text
https://你的帳號.github.io/detective-mystery/
```

Vite 會自動讀取 GitHub repository 名稱設定子路徑，所以不需要手動改 `base`。之後每次 push 到 `main`，朋友看到的版本都會自動更新。
