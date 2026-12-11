# 代码规范

## 目录

- `src/pages/` 路由页；`layouts/` 布局
- `components/{sections,home,hero,seo,nav,ui,icons}/`
- `content/` 文案数据；`config/` SEO；`hooks/`；`lib/`；`styles/`

## 文案

- 禁止在 JSX 硬编码长文案
- 先改 `../文案/官网文案.md`，再同步 `src/content/site.ts`
- SEO：`src/config/siteMeta.ts` + `components/seo/Seo.tsx`

## 组件

- 组件 PascalCase；hooks `use*`；优先具名导出（`App` 除外）
- 静态资源经 `lib/asset.ts` 的 `asset()`，勿手写死 base

## 质量门

```bash
npm run lint
npm run validate:content
npm run build
```
