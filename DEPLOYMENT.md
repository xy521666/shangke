# Vercel 部署说明

## 部署前检查

已验证：

- `npm run lint` 通过。
- `npm run build` 通过。
- Next.js App Router 使用 `src/app` 目录，路由包括 `/` 和 `/student/[id]`。
- `localStorage` 只在客户端读取，`useSyncExternalStore` 使用稳定的 server snapshot，避免 hydration mismatch。
- 生产模式下 `/manifest.webmanifest` 返回 200。
- 生产模式下 `/sw.js` 返回 200。

注意：

- 当前项目使用 `next-pwa@5.6.0`。`npm audit` 会提示其 Workbox 依赖链存在高危警告；`npm audit fix --force` 会降级到破坏性版本，不建议直接执行。后续可以在 `next-pwa` 发布兼容新版 Workbox 后升级。
- 本机 Windows 的 Next SWC native 包有损坏警告，因此 build 脚本固定使用 `next build --webpack`。Vercel 会执行同一个 `npm run build`。

## GitHub 上传命令

```bash
git init
git add .
git commit -m "Prepare Next.js PWA for Vercel"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
git push -u origin main
```

如果已经有远程仓库：

```bash
git remote set-url origin https://github.com/<你的用户名>/<你的仓库名>.git
git add .
git commit -m "Prepare Next.js PWA for Vercel"
git push
```

## Vercel 部署步骤

1. 打开 Vercel Dashboard。
2. 点击 `Add New...` -> `Project`。
3. 选择刚上传的 GitHub 仓库。
4. Framework Preset 选择 `Next.js`。
5. Build Command 使用 `npm run build`。
6. Install Command 使用 `npm install`。
7. Output Directory 留空。
8. 点击 `Deploy`。

项目包含 `vercel.json`，会自动设置：

- Next.js framework。
- `/sw.js` 的 Service Worker header。
- `/manifest.webmanifest` 的 manifest content type。

## 连接 GitHub 与自动部署

在 Vercel 导入 GitHub 仓库后：

- 推送到 `main` 分支会自动触发 Production Deployment。
- 推送到其他分支会自动生成 Preview Deployment。
- Pull Request 会生成独立预览链接。

常用发布命令：

```bash
git add .
git commit -m "Update app"
git push
```

## iPhone PWA 检查

部署到 Vercel 后，使用 HTTPS 地址在 iPhone Safari 打开：

1. 点击 Safari 底部分享按钮。
2. 选择“添加到主屏幕”。
3. 名称应显示为“课时管理”。
4. 从主屏幕图标打开后，应以 standalone 全屏模式运行。
5. 顶部/底部安全区域应保留留白，避开刘海和 Home Indicator。
6. 首次在线打开后，核心资源会被 service worker 缓存；再次打开可离线访问应用壳和已缓存页面。

PWA 配置位置：

- `public/manifest.webmanifest`
- `public/icon-192.png`
- `public/icon-512.png`
- `public/maskable-icon-512.png`
- `public/apple-touch-icon.png`
- `next.config.ts`
- `vercel.json`
