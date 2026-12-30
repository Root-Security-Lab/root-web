# 根技术与智能安全协会官网

Vite + React + TypeScript + Tailwind + React Three Fiber + React Router。

## 信息架构

- `/` 首页：沉浸式 Hero（3D）+ 跑马灯 + 一屏一事 Spotlight + 子页入口 + 荣誉速览 + CTA（动效集中）
- `/about` `/tech` `/awards` `/activities` `/team` `/links`：安静介绍子页（少动效；`/join` 重定向到友链）

## 开发

```bash
cd web
npm install
npm run dev
```

## 友链申请

从 `/links/` 进入 `/links/apply/`，通过 Web3Forms 提交申请。见[本机预览、收件配置与验收](docs/friend-links.md)和[公共表单接入](docs/public-form.md)。未配置 `VITE_WEB3FORMS_ACCESS_KEY` 时保留原友链列表，隐藏入口且不生成申请页。

## 构建

```bash
npm run build
npm run preview
```

## 文案与资源

- 正文源：`../文案/官网文案.md` → `src/content/locales/zh-CN/`。每个页面或用途单独一个 JSON，例如 `awards.json`、`navigation.json`、`seo.json`。各文件的 `content` 是展示数据，`ui` 是界面文案。
- 翻译时保留 JSON 键、路由、资源路径、各项 ID 和 `{year}` 等插值占位符，只翻译展示文本。荣誉级别用固定 ID，显示名称在 `ui.awardLevels` 里翻译。
- 友链申请文案先同步至 `src/content/locales/zh-CN/links.json` 的 `content.links.application`，由 `site.ts` 引用。
- 色板：`src/styles/tokens.css`；动效：`src/styles/motion.css`
- Logo：`public/brand/`；媒体：`public/media/`

## SEO / GEO / LLM

- 页面 Meta + JSON-LD：`src/components/seo/Seo.tsx`
- 站点常量：`src/config/siteMeta.ts`（部署时设 `VITE_SITE_URL`）
- `locales/zh-CN/feeds.json` 在构建时生成 `llms.txt` 和别名 `llm.txt`。
- `public/robots.txt`、`public/sitemap.xml`（域名需与 `VITE_SITE_URL` 对齐）

## 规范与送审

- **Codex**：`AGENTS.md` + `.agents/rules|skills` + `.codex/hooks.json`（危险 git 拦截、文案同步提醒）
- **Cursor**：`.cursor/rules|skills|hooks`（与 `.agents` 内容对齐；改一处请同步）
- 送审 skill：`icc-site-review`（`.agents/skills/` 或 `.cursor/skills/`）
- 内容门禁：`npm run validate:content`
- Lint：`npm run lint`；格式：`npm run format`
- Pre-commit：Husky + lint-staged（oxlint + Prettier）
- 发往 main 的 PR 自动执行 `npm run review:check`（下列三项）、`npm run test:delivery` 和 `npm run test:forms:ci`。该检查不部署网站。

```bash
npm run validate:content
npm run lint
npm run build
```
