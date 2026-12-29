# 官网组件与静态数据规范

- 修改前检查 `src/components/`、`src/hooks/` 和 `src/lib/` 中是否已有可复用实现。
- 相同职责复用同一组件，使用 props 或组合表达差异。禁止复制组件后改名维护。
- 确需独立组件时说明职责差异，提取共同逻辑。
- 静态文案与展示数据放 `src/content/locales/zh-CN/`。长文案先同步仓库外的 `文案/官网文案.md`。
- `site.ts` 负责类型和导出适配。图片等资源保留在 public，路径通过 `asset()` 处理。
- 送审前运行 `npm run review:check`，失败必须修复。语义重复需人工复核。
