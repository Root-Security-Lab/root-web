# 样式规范

## Tokens

色与字体只走 `src/styles/tokens.css`：`night` / `paper` / `fluoro` / `ember` / `mist` / `steel`。

禁止：紫白/紫靛渐变、Inter/Roboto/Arial 默认栈、暖奶油底 + 赤陶强调、无 token 的随意色。

## 布局工具类

优先复用 `index.css`：`section-pad`、`container-narrow`、`btn-press`、`font-display`、`media-frame`、`sr-only`。

## 首屏预算

Hero 只保留：品牌 + 一句话 + 副文 + CTA 组 + 主视觉。禁止统计条、奖项清单、活动列表进首屏。

品牌主标：中文全称「根技术与智能安全协会」，不用 ICC 作主标。

## 动效与无障碍

- 动效在 `styles/motion.css`；首页可集中动效，子页少动效
- 尊重 `prefers-reduced-motion`（CSS + `usePrefersReducedMotion`）
- 保留 skip-link、`:focus-visible`、装饰图 `aria-hidden`
