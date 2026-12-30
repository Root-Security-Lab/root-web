# 样式规范

## Tokens

站点配色和字体优先复用 `src/styles/tokens.css`，需要新增时说明用途并检查对比度。保留原始照片、证书和外部品牌标志的颜色及比例。尽量使用来源明确的真实标志，缺少素材时可以直接用文字。

## 布局工具类

优先复用 `index.css`：`section-pad`、`container-narrow`、`btn-press`、`font-display`、`media-frame`、`sr-only`。

## 信息层次

首页突出协会中文全称和主要工作。保留粒子树、切换交互和成员设计的细节，兼顾加载失败和小屏体验。内页按读者需要选择短文、图文、列表或折叠内容，不要求每页都配横幅、英文副标题、同型卡片或按钮组。图片应有清楚的主体，避免遮住证书文字或用强蒙层压暗真实照片。

## 动效与无障碍

- 动效在 `styles/motion.css`；首页可集中动效，子页少动效
- 尊重 `prefers-reduced-motion`（CSS + `usePrefersReducedMotion`）
- 保留 skip-link、`:focus-visible`、装饰图 `aria-hidden`
