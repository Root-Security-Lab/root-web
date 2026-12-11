---
name: icc-site-review
description: >-
  Runs the ICC association website pre-publish content review and validation.
  Use when the user asks for 送审, 上线前校验, content review, publish checklist,
  or validate:content for the root-web / 官网 project.
---

# ICC 官网送审校验

在 **本 skill 所在仓库的 `web/` 或当前 `web` 仓库根** 执行命令。若 cwd 已是 `web/`，直接跑 npm scripts。

目标：输出「可发布」或「阻断项」清单，不得跳过失败项。

## 流程

```
送审进度:
- [ ] 1. 读 checklist.md
- [ ] 2. npm run validate:content
- [ ] 3. npm run lint
- [ ] 4. npm run build
- [ ] 5. 汇总报告
```

### 1. 人工口径

打开 [checklist.md](checklist.md)，逐项核对文案源、隐私、肖像、占位与 SEO。

### 2. 自动校验

```bash
npm run validate:content
```

失败则修复 `src/content/site.ts` / `src/config/siteMeta.ts` / `public/sitemap.xml` / `public/robots.txt` 后重跑，直到通过。

### 3. Lint 与构建

```bash
npm run lint
npm run build
```

### 4. 报告格式

```markdown
## 送审结果：可发布 | 不可发布

### 阻断项

- …

### 建议项

- …

### 已执行命令

- validate:content: pass/fail
- lint: pass/fail
- build: pass/fail
```

有任一阻断项或命令失败 → **不可发布**。
