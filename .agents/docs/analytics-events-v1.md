# 《首批 4 类核心事件表 v1.0.1》（终版）

> 子任务：ROOT-18（Stage 3）｜与 [官网埋点工程规范](../rules/icc-analytics.md)、`src/lib/analytics-contract.ts` 对齐。
> 源码基线：`root-web` @ `77dfcfe59bd5ac029ca718247906df11a3808435`（行号为附件原始基线参考，实际位置以当前组件及调用函数为准）。
> 平台：Umami。**漏斗步骤仅支持 URL/事件名/URL 通配，不能按事件属性过滤**；区分 CTA 位置/奖项/外链须用「事件属性面板分组」，不要承诺漏斗内按属性过滤。Strict order 自 v3.5.1（严格模式下中间出现任何其他事件会断链）。
> 配额：每个自定义事件 = 1 + 3 属性 = 4 events；内置 pageview = 1 event（A4 待实测）。

---

## 事件 0｜页面访问（Umami 内置 pageview）

- **事件名**：Umami 内置 pageview（**无自定义事件名**；严禁另发 `page_view` 自定义事件）。
- **统计目的**：PV/UV、入口页、访问路径与停留；作为所有漏斗的 URL 步骤底座。
- **触发条件**：首屏落地（hydrateRoot/createRoot 后路由 effect 一次）+ SPA 路由切换完成；仅当归一化路径 ∈ 7 页白名单。**排除** `/join` 中间态、SPA 404、仅 hash/query 变化。
- **源码点位**：`src/main.tsx`（hydrate/create 分支）、`src/App.tsx`（7 页路由 + join 重定向 + NotFound）；`src/components/analytics/AnalyticsPageTracker.tsx` 监听路由 pathname 变化，将浏览器原始路径交给 `src/lib/analytics.ts` 归一化一次。
- **属性字段定义**（仅平台内置字段，**不附加自定义 data**）：

| 字段                                | 类型   | 必填       | 格式/口径                                                                                          |
| ----------------------------------- | ------ | ---------- | -------------------------------------------------------------------------------------------------- |
| `url`                               | string | 是（内置） | `normalizePath(window.location.pathname)`，7 页白名单之一，无 `/root-web` 前缀、无 query/hash      |
| `title` / `referrer` / `website` 等 | string | 平台自动   | 网站与标题按平台内置字段上报；触发时固化标题，referrer 外站仅保留来源 origin，站内仅合法归一化路径 |

- **完整合法 JSON 示例**（核心重写字段；其余内置字段平台自动携带）：

```json
{
  "url": "/awards/"
}
```

- **验收方法**：
  1. 直达 7 个正式页（`/`、`/about/`、`/tech/`、`/awards/`、`/activities/`、`/team/`、`/links/`）→ 各 **1 次** pageview，`url` 为归一化路径（无 `/root-web` 前缀）。
  2. SPA 切换 `/` → `/about/` → `/awards/` → `/links/` → 每次切换各 **1 次**。
  3. 站内跳 `/join` → 仅 `/links/` **1 次**，`/join` **0 次**；直达静态 `/join`（meta refresh）→ 最终 `/links/` **1 次**。
  4. 经过未知路由后返回原正式页新增 1 条；hash 锚点（`/awards/#challenge-cup`）→ **0 次**新增；SPA 未知路由 → **0 次**。
  5. `npm run dev`（StrictMode）首屏 → **1 次**（防重生效）。
  - 核对项：`url` 与自定义事件 `page_path` 逐字节一致；无 query/hash；无 `/root-web`。

---

## 事件 1｜加入协会 CTA：`join_cta_click`

- **事件名**：`join_cta_click`
- **统计目的**：入会/了解意愿的**代理指标**（全站无独立招新表单/报名按钮，严禁虚构）。可搭建漏斗：`URL /` → `join_cta_click` → `URL /links/`（或 `/about/`），窗口 60 分钟；按 `cta_id` 在事件属性面板分组区分入口（漏斗步骤不能按属性过滤）。
- **触发条件**：用户点击下列 5 个真实入口之一，在 `onClick` 中同步上报（导航前）。`/join` 重定向**不计入**本事件。
- **精确源码点位（5 个，首批精确绑定）**：

| `cta_id`             | 组件:行号                                                                               | 文案       | `destination` | `placement`（查表，不进 payload） |
| -------------------- | --------------------------------------------------------------------------------------- | ---------- | ------------- | --------------------------------- |
| `home_cta_links`     | `src/components/home/HomeCta.tsx:65-71`（`to="/links/"` 在 :66）                        | 浏览友链   | `/links/`     | `home_cta`                        |
| `home_cta_about`     | `src/components/home/HomeCta.tsx:72-77`（`to="/about/"` 在 :73）                        | 先了解协会 | `/about/`     | `home_cta`                        |
| `hero_primary_about` | `src/components/sections/Hero.tsx:43-49`（`to={primaryCta.href}` 在 :44，值 `/about/`） | 了解协会   | `/about/`     | `hero`                            |
| `nav_links_desktop`  | `src/components/sections/Nav.tsx:90-96`（`to="/links/"` 在 :91）                        | 友情链接   | `/links/`     | `nav_desktop`                     |
| `nav_links_mobile`   | `src/components/sections/Nav.tsx:174-181`（`to="/links/"` 在 :175）                     | 友情链接   | `/links/`     | `nav_mobile`                      |

> 明确排除：Hero「技术方向」次按钮、Footer 站点地图、返回首页、FAQ 手风琴、移动菜单开合、Hero 技术线切换、`/join` 重定向。

- **属性字段定义（恰好 3 个）**：

| 字段          | 类型   | 必填 | 枚举/格式                                                                                             |
| ------------- | ------ | ---- | ----------------------------------------------------------------------------------------------------- |
| `page_path`   | string | 是   | 7 页白名单（点击发生页，通常为 `/`）                                                                  |
| `cta_id`      | string | 是   | `home_cta_links` / `home_cta_about` / `hero_primary_about` / `nav_links_desktop` / `nav_links_mobile` |
| `destination` | string | 是   | `/links/` / `/about/`                                                                                 |

- **完整合法 JSON 示例**：

```json
{
  "name": "join_cta_click",
  "data": {
    "page_path": "/",
    "cta_id": "home_cta_links",
    "destination": "/links/"
  }
}
```

- **验收方法**：
  1. 依次点击 5 个入口各 1 次 → 共 **5 条** `join_cta_click`，逐条核对 `cta_id` / `destination` / `page_path` 与上表一致。
  2. 同一按钮 1000ms 内连点 2 次 → **1 条**（节流）。
  3. 触发 `/join` 重定向 → **0 条** `join_cta_click`。
  4. 核对项：属性数 = 3；无 `placement` 进 payload；无 PII；`page_path` 与内置 pageview `url` 同口径。

---

## 事件 2｜奖项详情点击：`award_detail_click`

- **事件名**：`award_detail_click`
- **统计目的**：奖项兴趣度与详情转化。漏斗：`URL /` → `award_detail_click` → `URL /awards/`；按 `award_id` / `entry` 事件属性面板分组。
- **触发条件**：打开奖项详情弹窗（奖项页卡片）或点击首页荣誉卡片跳转奖项详情时上报；**排除**弹窗内 prev/next、键盘左右、关闭、Coverflow 轮播切换。
- **精确源码点位（2 个主点位）**：

| `entry`       | 组件:行号                                                                                                        | 行为                     | `page_path`       |
| ------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------ | ----------------- |
| `awards_page` | `src/pages/AwardsPage.tsx:70-86`（卡片按钮 `setSelected(index); dialog.current?.showModal()`，showModal 在 :76） | 打开 `<dialog>` 详情弹窗 | `/awards/`        |
| `home_strip`  | `src/components/home/HomeAwardsStrip.tsx:88-92`（`to={'/awards/#' + item.id}` 在 :89）                           | SPA 跳转 `/awards/#<id>` | `/`（点击发生页） |

> 排除点位：`AwardsPage.tsx:126-144`（上一个/下一个 `move(-1)/move(1)`）、`:103-106`（键盘 ArrowLeft/Right）、`:107-118`（关闭/遮罩）、`HomeAwardsStrip.tsx:71-77`（「全部荣誉」→ `/awards/`，属普通导航非详情）、Coverflow 轮播切换。

- **属性字段定义（恰好 3 个）**：

| 字段        | 类型   | 必填 | 枚举/格式                                                                             |
| ----------- | ------ | ---- | ------------------------------------------------------------------------------------- |
| `page_path` | string | 是   | `/awards/`（awards_page）或 `/`（home_strip）                                         |
| `award_id`  | string | 是   | `challenge-cup` / `iscc-2026` / `smart-car` / `zhiyu-yunshu` / `greater-bay-area-cup` |
| `entry`     | string | 是   | `awards_page` / `home_strip`                                                          |

> `award_title` / `award_level` / `award_year` 由 `award_id` 查 `AWARD_META` 映射，**不进 payload**。

- **完整合法 JSON 示例**：

```json
{
  "name": "award_detail_click",
  "data": {
    "page_path": "/awards/",
    "award_id": "challenge-cup",
    "entry": "awards_page"
  }
}
```

- **验收方法**：
  1. 奖项页依次打开 5 张卡片弹窗 → **5 条**（`entry=awards_page`，`page_path=/awards/`，`award_id` 各不同）。
  2. 弹窗内 prev/next、键盘左右、关闭 → **0 条**新增。
  3. 首页依次点击 5 张荣誉卡片 → **5 条**（`entry=home_strip`，`page_path=/`）。
  4. 同一卡片 1000ms 内连点 → **1 条**。
  - 核对项：属性数 = 3；无 title/level/year 进 payload；`award_id` 枚举与 `site.ts` 一致。

---

## 事件 3｜外链点击：`outbound_link_click`

- **事件名**：`outbound_link_click`
- **统计目的**：友链外链转化。漏斗：`URL /links/` → `outbound_link_click`；按 `link_id` / `destination_host` 事件属性面板分组。
- **触发条件**：点击友情链接页 6 个 `target="_blank"` 外链，在 `<a>` `onClick` 中同步上报（不 `preventDefault`、不延迟导航）。
- **精确源码点位**：`src/pages/LinksPage.tsx:54-83`（`href={item.href}` 在 :55、`target="_blank"` 在 :56；全站唯一 `target="_blank"` 处）；数据 `src/content/site.ts:242-285`。

| `link_id`   | 名称               | `destination_host`（仅主机名） | `link_tag`（查表，不进 payload） |
| ----------- | ------------------ | ------------------------------ | -------------------------------- |
| `school`    | 广东技术师范大学   | `www.gpnu.edu.cn`              | 学校                             |
| `openeuler` | openEuler          | `www.openeuler.org`            | 开源                             |
| `kylin`     | 银河麒麟           | `www.kylinos.cn`               | 开源                             |
| `harmonyos` | HarmonyOS          | `developer.huawei.com`         | 开源                             |
| `kunpeng`   | 鲲鹏社区           | `www.hikunpeng.com`            | 产教                             |
| `openatom`  | 开放原子开源基金会 | `www.openatom.org`             | 开源                             |

- **属性字段定义（恰好 3 个）**：

| 字段               | 类型   | 必填 | 枚举/格式                                                               |
| ------------------ | ------ | ---- | ----------------------------------------------------------------------- |
| `page_path`        | string | 是   | `/links/`                                                               |
| `link_id`          | string | 是   | `school` / `openeuler` / `kylin` / `harmonyos` / `kunpeng` / `openatom` |
| `destination_host` | string | 是   | 仅主机名（`new URL(href).hostname`），严禁路径/query                    |

> `link_name` / `link_tag` 由 `link_id` 查 `LINK_META` 映射，**不进 payload**。

- **完整合法 JSON 示例**：

```json
{
  "name": "outbound_link_click",
  "data": {
    "page_path": "/links/",
    "link_id": "school",
    "destination_host": "www.gpnu.edu.cn"
  }
}
```

- **验收方法**：
  1. 依次点击 6 个外链各 1 次 → **6 条**，逐条核对 `link_id` / `destination_host` 与上表一致。
  2. 同一外链 1000ms 内连点 → **1 条**。
  - 核对项：属性数 = 3；`destination_host` 仅主机名（无 `https://`、无路径、无 query）；无 name/tag 进 payload；无 PII。

---

## 配额与漏斗备注

- 月用量 `U = PV + 4C`（C = 三类自定义事件总数）。80K/月预警；高流量档可能超限停采（Hobby 超限暂停至次月或升级）。
- 所有漏斗步骤只能用 URL/事件名；按 `cta_id` / `award_id` / `entry` / `link_id` / `destination_host` 的细分一律走事件属性面板分组，**不在漏斗步骤内按属性过滤**。
