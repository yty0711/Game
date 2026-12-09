# 將夜更偵探社部署到 GitHub Pages

## 1. 建立 GitHub repository

登入 GitHub，按右上角 **+ → New repository**。

- Repository name：`detective-mystery`
- Visibility：選 **Public**，朋友才可以直接開啟遊戲
- 不要勾選 Add a README、`.gitignore` 或 License，因為專案已經有這些檔案

建立後，複製 repository 的 HTTPS 網址，例如：

```text
https://github.com/你的帳號/detective-mystery.git
```

## 2. 將專案推上 GitHub

在終端機進入專案資料夾 `/home/ubuntu/detective-mystery`，逐行執行：

```bash
git init
git add .
git commit -m "Build detective mystery game"
git branch -M main
git remote add origin https://github.com/你的帳號/detective-mystery.git
git push -u origin main
```

如果專案本身已經有 Git remote，跳過 `git init` 和 `git remote add origin`。如遇到 `remote origin already exists`，使用：

```bash
git remote set-url origin https://github.com/你的帳號/detective-mystery.git
git push -u origin main
```

## 3. 開啟 GitHub Pages

進入 repository 的 **Settings → Pages**。

在 **Build and deployment → Source** 選擇 **GitHub Actions**。

專案內的 `.github/workflows/deploy-pages.yml` 會自動執行：

1. 安裝依賴
2. 建置 React 遊戲
3. 上傳 `dist/public`
4. 發布到 GitHub Pages

## 4. 取得遊戲網址

進入 repository 的 **Actions**，等待 `Deploy detective game to GitHub Pages` 完成。之後到 **Settings → Pages** 查看網址，通常會是：

```text
https://你的帳號.github.io/detective-mystery/
```

要注意網址最後的 `/`，因為這是 repository Pages 的子路徑。

## 5. 之後更新遊戲

修改程式或案件後執行：

```bash
git add .
git commit -m "Update detective cases"
git push
```

每次 push 到 `main`，GitHub Actions 都會重新部署。朋友重新整理頁面後就會看到新版本。

## 常見問題

### Actions 顯示失敗

先進入失敗的 workflow，打開紅色的步驟查看錯誤。最常見原因是依賴安裝失敗或 GitHub Pages Source 尚未選擇 GitHub Actions。

### 網址打開但案件載入失敗

確認使用完整的 repository Pages 網址，例如 `https://帳號.github.io/detective-mystery/`，不要只開 `https://帳號.github.io/`。這個專案已經設定好 repository 子路徑和 `levels.json` 載入方式。

### 朋友看到舊版本

等待 Actions 顯示成功後，再用瀏覽器無痕視窗開啟網址。GitHub Pages 和瀏覽器快取可能需要短時間更新。
