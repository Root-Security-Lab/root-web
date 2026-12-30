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
- [ ] 2. npm run review:check
- [ ] 3. 核对组件复用和静态数据归属
- [ ] 5. 汇总报告
```

### 1. 人工口径

打开 [checklist.md](checklist.md)，逐项核对文案源、隐私、肖像、占位与 SEO。

### 2. 自动校验

```bash
npm run review:check
```

此命令强制执行 Guardrails、文案校验、Lint 和构建。任一步失败均阻断送审，修复后重跑。

### 3. 组件与数据人工复核

检查新增组件是否能复用现有实现，确认静态展示数据位于 JSON。自动检查只能发现部分同名导出，语义重复须人工确认。

### 4. 报告格式

```markdown
## 送审结果：可发布 | 不可发布

### 阻断项

- …

### 建议项

- …

### 已执行命令

- validate:content: pass/fail
- validate:guardrails: pass/fail
- lint: pass/fail
- build: pass/fail
```

有任一阻断项或命令失败 → **不可发布**。
