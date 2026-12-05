# 星绘补给站文档站（VitePress）

面向星绘补给站（`naidoc.tenshimomone.com`）的 NovelAI 绘图与小说接入文档、功能与点数精算器、报错排障中心及 API 接口文档。

## 本地开发与预览

```bash
npm install
npm run docs:dev
```

## 生产构建

```bash
npm run docs:build
npm run docs:preview
```

## GitHub Pages 发布说明

仓库已配置 `.github/workflows/deploy.yml` 与 `docs/public/CNAME`（`naidoc.tenshimomone.com`）。首次切换后请在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**，之后推送到 `main` 分支即会自动构建并发布。
