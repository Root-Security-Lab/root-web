# AGENTS

本目录是官网 **git 仓库根**（Vite + React + TS + Tailwind）。若工作区打开上级 `icc官网/`，请同时遵守上级 `AGENTS.md`；冲突时以更靠近当前文件的指引为准，硬红线取更严者。

## 读取顺序

1. 本文件
2. 非空 `AGENTS.local.md`（可选）
3. 按任务读 `.agents/rules/` / `.agents/skills/`

| 任务                           | 必读                                      |
| ------------------------------ | ----------------------------------------- |
| 改 TS/TSX、组件                | `.agents/rules/icc-coding.md`             |
| 埋点、数据统计、事件或分析部署 | `.agents/rules/icc-analytics.md`          |
| 改样式 / 首屏                  | `.agents/rules/icc-style.md`              |
| 改文案 / 成员 / SEO            | `.agents/rules/icc-content-review.md`     |
| 送审 / 发布检查                | `.agents/skills/icc-site-review/SKILL.md` |

文案源在仓库外：`../文案/官网文案.md` → `src/content/locales/zh-CN/`。静态展示数据放 JSON，组件优先复用，禁止重复实现相同职责。

## 官网编辑原则

先想清楚读者来这一页想了解什么。面向同学的介绍优先讲协会在做的事，用项目、作品或活动的真实细节说明。章程摘要与日常介绍分开，给需要查条文的人保留直达入口。参考高校页面时借鉴叙事和层次，协会的事实与制度以自己的材料为准。

样式指引是默认选择。根据内容决定版式，保留成员已有的交互与视觉特色。内部审核用语、开发提示和规则本身留在项目文档。具体做法见内容与样式规则。

## 硬红线

- 主标：根技术与智能安全协会（不用 ICC 主标）
- 成员仅姓名 + 职务（+ 部门）；无隐私字段上线
- 无「待确认」上线文案；协会成员照片按用户确认可保留露脸，其他未授权人像不用
- Token 色板：`src/styles/tokens.css`
- Commit 前用户确认；禁止 force push / hard reset

## Verification

```bash
npm run review:check
```
