# 代码规范

## 目录

- `src/pages/` 路由页；`layouts/` 布局
- `components/{sections,home,hero,seo,nav,ui,icons}/`
- `content/` 文案数据；`config/` SEO；`hooks/`；`lib/`；`styles/`

## 文案

- 禁止在 JSX 硬编码长文案
- 先改 `../文案/官网文案.md`，再同步 `src/content/locales/zh-CN/`。静态文案和结构化展示数据统一放 JSON，`site.ts` 仅提供类型和导出适配。
- SEO：`src/config/siteMeta.ts` + `components/seo/Seo.tsx`

## 组件

- 组件 PascalCase；hooks `use*`；优先具名导出（`App` 除外）
- 静态资源经 `lib/asset.ts` 的 `asset()`，勿手写死 base
- 新建组件前先检查 `src/components/`、现有 hooks 和工具函数。优先复用已有组件，通过 props 扩展合理差异。
- 禁止为相同职责重复实现或复制组件。确需拆分时说明职责差异，并合并可共享的逻辑。

## 质量门

```bash
npm run review:check
```
