# NCWU × UrFU 留学指南与校园二手平台 · 维护与云同步指南

本项目采用 **源码与静态发布分离** 结构，直接兼容 GitHub Pages（`main` 分支根目录静态发布），推送 `main` 即刻更新 `https://yaro944.github.io/lz/`。

- **源码目录**：`web/`（Vite + React + TypeScript + Tailwind CSS + Framer Motion）
- **发布产物**：仓库根目录 `index.html`、`assets/`、`images/`、`docs/`、`专业认证.pdf`、`.nojekyll`

---

## 一、日常修改与上线流程

```bash
cd web
npm install        # 首次安装依赖
npm run dev        # 本地热更新调试
npm run build      # 编译并直接输出最新静态文件到仓库根目录
```

构建完成后，回到仓库根目录执行 `git add -A && git commit -m "..." && git push origin main`，等待约 1 分钟即可在 `https://yaro944.github.io/lz/` 看到更新。

---

## 二、3 分钟开启二手平台“多人云端实时同步”（0 元免费方案）

未配置后端时，二手集市会自动运行在**本地演示模式**（浏览器 `localStorage` 演示）。  
要让所有叶卡同学实时看到彼此发布的闲置与求购，只需 3 步接入免费 **Supabase**：

1. 访问 [supabase.com](https://supabase.com/) 创建免费项目（建议选 Singapore 或 Frankfurt 节点）。
2. 在 Supabase 后台打开 **SQL Editor**，粘贴本仓库 `supabase/schema.sql` 并点击 **Run**（建议把脚本里的管理员总码 `ADMIN944` 改成你自己的密匙，方便随时帮同学删帖）。
3. 在 `web/` 目录下新建 `.env.local`（已被 `.gitignore` 忽略，不会泄露），填入：
   ```env
   VITE_SUPABASE_URL=https://你的项目ID.supabase.co
   VITE_SUPABASE_ANON_KEY=你的_anon_public_key
   VITE_MARKET_INVITE_CODE=URFU2026
   ```
4. 运行 `cd web && npm run build`，再把生成的根目录静态文件提交并推送到 `main` 即可上线多人云同步！
