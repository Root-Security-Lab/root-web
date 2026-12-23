# 《数据隔离、关闭采集、回退与社团换届交接 SOP》v1.0.1（终版合入 Stage 5 终审修补）

> 子任务：ROOT-21（Stage 3｜隔离与治理手册）
> 适用站点：`https://root-security-lab.github.io/root-web/`
> 适用仓库：`https://github.com/root-security-lab/root-web`（Vite 8 + React 19 + React Router v7 + `scripts/prerender.mjs` 静态预渲染 + `hydrateRoot` + `StrictMode`）
> 定案口径来源：统筹反重力在 ROOT-21 的《Stage 3 放行与统筹拍板定案口径》评论；与 ROOT-18《埋点规范 v1》保持 100% 一致。
> 文档定位：面向协会成员的**可执行操作手册**。凡标注「验收」的步骤，必须逐条核对通过才算完成。

---

## 0. 适用范围与方案基线（先读这一节）

### 0.1 定案工具

| 场景                                 | 方案                        | 关键约束（必须写进交接文档）                                                                                                                                              |
| ------------------------------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 默认：零预算、零服务器               | **Umami Cloud Hobby（$0）** | 100K events/月（**属性计入事件数**）、**1 个网站**、数据保留 **6 个月**、**无团队席位**、仅 Dashboard 手动导出 **gzip CSV**、**无 API**、超限**直接暂停采集**至次月或升级 |
| 备选                                 | PostHog Cloud 免费档        | 仅在 Umami 不可用时经统筹同意后启用；切换时按本 SOP 第 3 章回退 + 重新接入                                                                                                |
| 扩展：协会自备国内服务器且配有运维人 | 自托管 Umami（MIT 协议）    | 迁移须核对并更新 `VITE_UMAMI_SCRIPT_URL` 与目标实例的 `VITE_UMAMI_WEBSITE_ID`；但服务器升级/备份/HTTPS/换届运维责任必须纳入第 4 章交接                                    |

> 不推荐 GA4（国内校园网可达性与广告拦截风险等因素，见 ROOT-15/16/20 定案）。

### 0.2 环境变量统一命名（Stage 4 Cursor 直接使用，严禁改名）

| 变量名                         | 取值                 | 生产默认                                               | 说明                                                                           |
| ------------------------------ | -------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `VITE_ANALYTICS_ENABLED`       | `'true'` / `'false'` | 由 GitHub Repository Variable 控制（未设置 = `false`） | **第一闸门/主开关**；`false` 时脚本不注入、连 `script.js` 都不下载、零外部请求 |
| `VITE_ANALYTICS_DEBUG`         | `'true'` / `'false'` | `false`（生产禁止开启）                                | dry-run：控制台输出结构化 payload，**不发外网请求**                            |
| `VITE_UMAMI_WEBSITE_ID`        | 站点 UUID            | 由 GitHub Repository Variable 注入                     | Umami 后台 `Settings → Websites` 获取                                          |
| `VITE_UMAMI_SCRIPT_URL`        | URL                  | `https://cloud.umami.is/script.js`                     | 切自托管时同步核对网站 UUID 与域名路径白名单                                   |
| `VITE_ANALYTICS_ALLOWED_HOSTS` | 主机名               | `root-security-lab.github.io`                          | **第二闸门**主机名白名单，多主机名用逗号分隔                                   |
| `VITE_ANALYTICS_ALLOWED_BASE`  | 路径前缀             | `/root-web`                                            | **第二闸门**路径白名单                                                         |

> 这些是 Vite 的 `VITE_` 前缀变量，在 **构建时**编译进产物。**改变量 ≠ 立即生效**：必须重新 `npm run build` 并重新部署（详见第 2 章）。

### 0.3 三层隔离闸门（设计依据，验收时逐层核对）

1. **第一闸门（生产构建与主开关）**：仅当 Vite `PROD` 为真、`VITE_ANALYTICS_ENABLED === 'true'`、debug 关闭且网站 UUID 非空时，`src/lib/analytics.ts` 才允许进入真实采集；其余情况不注入追踪脚本、不发分析请求。停采验收**以此闸门为准**。
2. **第二闸门（主机名 + 路径）**：仅当 `window.location.hostname` 命中 `VITE_ANALYTICS_ALLOWED_HOSTS` **且** `window.location.pathname` 按路径段边界匹配 `VITE_ANALYTICS_ALLOWED_BASE`（去掉尾斜杠记为 `allowedBase`，判断 `pathname === allowedBase || pathname.startsWith(allowedBase + '/')`；必须读取 `window.location.pathname`，不可读 React Router 已剥离前缀的 `location.pathname`）时才放行。用于堵住未来「同主机名、不同子路径预览站（如 `/root-web-preview/`）」被 `data-domains` 误放行的漏洞。
3. **第三闸门（平台原生兜底）**：注入标签携带 `data-domains="root-security-lab.github.io"`。**注意：`data-domains` 只阻止发送、不阻止下载 `script.js`**，因此不能作为停采判据。

---

## 1. 模块① 预览环境与生产环境数据隔离配置

### 1.1 三类运行环境矩阵

| 环境               | 典型入口/hostname                       | `VITE_ANALYTICS_ENABLED` | `VITE_ANALYTICS_DEBUG` | 是否发真实请求 | 允许的处置                              |
| ------------------ | --------------------------------------- | ------------------------ | ---------------------- | -------------- | --------------------------------------- |
| `local dev`        | `localhost` / `127.0.0.1`               | `false`                  | `true`（可选）         | 否             | 用 dry-run 在控制台看 payload           |
| `local/PR preview` | `vite preview`、非官方域名预览站        | `false`                  | `true`（可选）         | 否             | 用 dry-run 看 payload，绝不污染生产报表 |
| `production`       | `root-security-lab.github.io/root-web/` | `true`（仅生产构建注入） | **必须为 `false`**     | 是             | 唯一允许产生真实数据的环境              |

> 原则：**只有「官方主机名 + `/root-web` 路径 + 生产构建注入 `true`」三者同时满足才上报**。其余任何组合都不得污染生产报表。

### 1.2 一次性初始化（由接手维护的同学执行）

**步骤 1：本地模板文件 `.env.example`（提交进仓库）**

```dotenv
# 复制为 .env.local（dev）或 .env.production.local（preview）后使用；.env.local / .env.production.local 已被 gitignore
VITE_BASE=/root-web/

# 主开关：本地一律 false，绝不在本地打开真实采集
VITE_ANALYTICS_ENABLED=false
# dry-run：本地/预览调试设为 true，仅在控制台输出，不发外网
VITE_ANALYTICS_DEBUG=false

# 生产站点 UUID（本地留空；由 GitHub Repository Variables 在生产构建注入）
VITE_UMAMI_WEBSITE_ID=
VITE_UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js
VITE_ANALYTICS_ALLOWED_HOSTS=root-security-lab.github.io
VITE_ANALYTICS_ALLOWED_BASE=/root-web
```

**步骤 2：`.env.production`（仓库已有，保持 fail-safe）**

确认 `.env.production` 中保持 `VITE_BASE=/root-web/`（`:2`），并显式写入 `VITE_ANALYTICS_ENABLED=false`，使**任何人在本地执行 `npm run build` 都不会产生真实采集**。生产开启只靠 CI 注入的 Repository Variable（步骤 3）。

```dotenv
VITE_BASE=/root-web/
VITE_ANALYTICS_ENABLED=false
```

**步骤 3：GitHub Repository Variables（生产真实开关）**

路径：仓库页 → `Settings` → `Secrets and variables` → `Actions` → `Variables` 选项卡 → `New repository variable`。逐条新建：

| Variable 名称                  | 值                                                                     |
| ------------------------------ | ---------------------------------------------------------------------- |
| `VITE_ANALYTICS_ENABLED`       | `true`（启动时；停采改成 `false`）                                     |
| `VITE_UMAMI_WEBSITE_ID`        | Umami 后台复制的站点 UUID                                              |
| `VITE_UMAMI_SCRIPT_URL`        | `https://cloud.umami.is/script.js`（切自托管时改 URL 并核对网站 UUID） |
| `VITE_ANALYTICS_ALLOWED_HOSTS` | `root-security-lab.github.io`                                          |
| `VITE_ANALYTICS_ALLOWED_BASE`  | `/root-web`                                                            |
| `VITE_ANALYTICS_DEBUG`         | `false`（生产**严禁**设为 `true`）                                     |

> **`VITE_ANALYTICS_ENABLED` 不设置或为空 = 关闭**，这是 fail-safe 设计。任何新成员接手时先核对这个变量是否存在。

**步骤 4：在 `.github/workflows/deploy-pages.yml` 的 build 步骤注入变量**

该 workflow 的真实流程（`:1-59`）为：`push main` → `npm ci` → `lint` → `validate:content` → `npm run build` → 上传 `dist` → `deploy-pages`。构建变量在 `:41-43`。在该 build 步骤的 `env:` 块中补齐（保留原有 `VITE_BASE`）：

```yaml
- name: Build
  run: npm run build
  env:
    VITE_BASE: /root-web/
    VITE_ANALYTICS_ENABLED: ${{ vars.VITE_ANALYTICS_ENABLED || 'false' }}
    VITE_ANALYTICS_DEBUG: ${{ vars.VITE_ANALYTICS_DEBUG || 'false' }}
    VITE_UMAMI_WEBSITE_ID: ${{ vars.VITE_UMAMI_WEBSITE_ID }}
    VITE_UMAMI_SCRIPT_URL: ${{ vars.VITE_UMAMI_SCRIPT_URL || 'https://cloud.umami.is/script.js' }}
    VITE_ANALYTICS_ALLOWED_HOSTS: ${{ vars.VITE_ANALYTICS_ALLOWED_HOSTS || 'root-security-lab.github.io' }}
    VITE_ANALYTICS_ALLOWED_BASE: ${{ vars.VITE_ANALYTICS_ALLOWED_BASE || '/root-web' }}
```

> CI 中 `env:` 设置的变量优先级高于 `.env.production`，所以「本地默认 false，生产由 Repository Variable 打开」可以稳定成立。

### 1.3 三类环境的日常操作

- **日常开发（`npm run dev`）**：在 `.env.local` 中保持 `VITE_ANALYTICS_ENABLED=false`；需要调试埋点时将 `VITE_ANALYTICS_DEBUG=true`，打开浏览器控制台查看结构化 payload（不发外网）。
- **生产构建预览（`npm run build && npm run preview`）**：因 `.env.production` 为 `false`，默认零采集；需要 dry-run 时新建 `.env.production.local` 写入 `VITE_ANALYTICS_DEBUG=true`（该文件 gitignore）。
- **生产部署**：仅 `push main` 触发 Pages workflow，由 Repository Variables 决定是否开启。**任何人不得在本地把 `VITE_ANALYTICS_ENABLED` 改成 `true` 后提交**。

### 1.4 隔离验收清单（每次改动埋点/部署脚本后执行）

- [ ] 本地 `npm run dev` + `VITE_ANALYTICS_DEBUG=true`：控制台有 payload；Network 过滤 `cloud.umami.is` / `script.js` → **0 条请求**。
- [ ] 本地 `npm run build && npm run preview`（不设 DEBUG）：Network → **0 条分析请求**。
- [ ] 生产站点打开 `https://root-security-lab.github.io/root-web/`：Network 中允许且仅允许来自 `root-security-lab.github.io/root-web/` 的 1 份 `script.js` 与上报请求。
- [ ] 模拟非官方路径（如 `/root-web-preview/`，若存在）：第二闸门拦截 → 零注入、零上报。
- [ ] Dashboard「实时」面板：本地/预览操作期间**无新增事件**。

---

## 2. 模块② 一键关闭采集与应急停采

> 适用场景：发现误采、PII 风险、配额告警或需要临时停采。**全程不改业务代码**。

### 2.1 全局停采（影响所有访客，标准做法）

1. 打开仓库 `Settings → Secrets and variables → Actions → Variables`。
2. 找到 `VITE_ANALYTICS_ENABLED`，点击编辑，把值改为 `false`；若变量不存在则无需操作（默认即关闭）。
3. 进入 `Actions` 选项卡 → 选择 `Deploy to GitHub Pages`（即 `deploy-pages.yml`）工作流 → 点击 `Run workflow` → 选择 `main` 分支 → 确认运行；或直接 `push` 一次空提交到 `main` 触发。
4. 等待 workflow 全绿（含 `npm run build` 与 deploy 步骤）。

> 提醒：因为变量在**构建时**编译，仅改 Repository Variable 不会改变已部署站点，**必须重跑 Pages workflow**。

### 2.2 停采验收（必须全部通过）

1. 用**无痕/新浏览器**打开 `https://root-security-lab.github.io/root-web/`（避开缓存）。
2. `F12` → `Network` → 过滤 `umami`，再刷新：应看到 **0 条**对 `cloud.umami.is` 或 `VITE_UMAMI_SCRIPT_URL` 的请求，且**没有** `script.js` 下载。
3. `Console` 执行：`document.querySelector('script[data-website-id]')` → 返回 `null`。
4. 点击若干 CTA、切换路由后，Umami Dashboard「实时」面板无新增事件。

> 判据以第一闸门（脚本未注入、未下载 `script.js`）为准；**不要**用 `data-domains` 作为判据——它只阻止发送、不阻止下载脚本。

### 2.3 个人临时屏蔽（只影响当前浏览器，供个别成员自查/演示用）

在浏览器控制台执行（Umami 官方支持的本地禁用开关）：

```js
localStorage.setItem('umami.disabled', '1')
```

恢复：

```js
localStorage.removeItem('umami.disabled')
```

> 这**不是**全局停采手段，不能替代 2.1；交接文档中需注明二者区别。

### 2.4 应急快速决策表

| 现象                          | 立即动作                                                             |
| ----------------------------- | -------------------------------------------------------------------- |
| 发现某事件带疑似 PII          | 执行 2.1 全局停采 → 按第 3 章回退或按 ROOT-18 修正字段 → 重新上线    |
| Umami 月度事件接近 80K 预警线 | 先执行 2.1 停采避免超限暂停 → 排查是否重复上报 → 按需升级或下月恢复  |
| 校园网大量用户反馈页面异常    | 执行 2.1 停采 → 对照 ROOT-20 域名可达性基线复测 → 决策是否切备选方案 |
| 仅某成员个人不希望被统计      | 用 2.3 的 `localStorage` 屏蔽，无需全局停采                          |

---

## 3. 模块③ 完整回退清单（Rollback Checklist）

> 适用场景：方案不适用、切换备选方案（PostHog / 自托管）、或停止官网埋点。按顺序执行，每一步都勾选验收。

| #   | 操作                                                                                                                                                                                     | 验收标准                                                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | 先按第 2 章执行**全局停采**，确认线上 Network 零分析请求                                                                                                                                 | 2.2 全部通过                                                                                         |
| 2   | 删除新增埋点源文件：`src/lib/analytics.ts`、`src/lib/analytics-contract.ts`、`src/components/analytics/AnalyticsPageTracker.tsx`、`src/vite-env.d.ts`（如无其他自定义 env 类型）         | 4 个文件均不存在                                                                                     |
| 3   | 从 `src/layouts/SiteLayout.tsx` 移除 `<AnalyticsPageTracker />` 挂载及导入，并清理任何本地验证脚本（`scripts/verify-analytics*.mjs` 仅用于本地复验，严禁随生产提交）                     | 全局 `grep -R "analytics" src/` 零命中                                                               |
| 4   | 移除 6 个业务组件中的埋点调用：`HomeCta.tsx`、`Hero.tsx`、`Nav.tsx`、`AwardsPage.tsx`、`HomeAwardsStrip.tsx`、`LinksPage.tsx`                                                            | `grep -R "trackJoinCta\|trackAwardDetail\|trackOutboundLink\|trackPageview\|umami" src/` 无残留      |
| 5   | 清理本地环境变量文件：从 `.env.example`、`.env.production` 删除全部 `VITE_ANALYTICS_*` / `VITE_UMAMI_*` 行；仅移除本地 `.env.local` / `.env.production.local` 中的分析变量，保留其他配置 | 文件中无残留变量                                                                                     |
| 6   | 清理 GitHub Repository Variables：删除 6 个 `VITE_ANALYTICS_*` / `VITE_UMAMI_*` 变量                                                                                                     | Variables 列表无相关项                                                                               |
| 7   | 清理 `.github/workflows/deploy-pages.yml`：删除 build 步骤 `env:` 中注入的分析变量（保留 `VITE_BASE`）                                                                                   | YAML 中无分析变量                                                                                    |
| 8   | 检查依赖：Umami 方案零生产 npm 依赖；若本地验证曾临时安装 `playwright` 或曾试接 PostHog，务必确认 `package.json` / `package-lock.json` 未残留 `playwright` 或 `posthog-js`               | `npm ls posthog-js playwright` 均报未安装                                                            |
| 9   | `npm ci && npm run lint && npm run build`（含 `scripts/prerender.mjs` 预渲染）全部通过                                                                                                   | 命令退出码 0，无预渲染报错                                                                           |
| 10  | 核查产物零外部追踪脚本：`grep -R -n "cloud.umami.is\|data-website-id\|/script.js\|posthog" dist/` → **0 命中**                                                                           | 无命中；`dist/404.html`（约 971 B，仅 `NotFound`）、`dist/join/index.html`、`dist/index.html` 均干净 |
| 11  | 本地 `npm run preview` 打开首页与 9 个预渲染路由，`Network` 零分析请求                                                                                                                   | 0 条请求                                                                                             |
| 12  | 平台侧收尾：在 Umami Dashboard 先手动导出最后一份 gzip CSV 归档（见 4.2），再视情况删除网站/账户                                                                                         | 归档文件已入协会网盘                                                                                 |
| 13  | 重新 `push main` 触发 Pages workflow 部署回退后的干净产物，线上复验                                                                                                                      | 2.2 验收通过                                                                                         |
| 14  | 更新本 SOP / ROOT-18 规范版本记录，注明回退日期与原因                                                                                                                                    | 变更记录已填写                                                                                       |

> **特别提醒（ROOT-16 硬隐患 #1）**：`scripts/prerender.mjs:42` 仅剥离 `<script type="module">`。**严禁**把追踪脚本写成 `index.html` 的经典 `<script defer>`——那样会泄漏进 `dist/404.html` 与 `dist/join/index.html`，造成直达 `/join` 重复上报与 404 污染。回退后务必核查第 10 步。

---

## 4. 模块④ 隐私合规、数据保留与社团换届交接 SOP

### 4.1 Umami Cloud Hobby 后台推荐配置

首次由当前管理员登录 Umami Cloud（用协会公共邮箱，见 4.3），逐项设置：

1. **数据区域**：选择离主要访客最近且合规的可用区域；记录所选区域到交接文档。
2. **数据保留**：Hobby 固定为 **6 个月**（无更长选项）→ 必须依赖 4.2 的定期归档来满足「留档超过 6 个月」的需求。
3. **隐私告知**：依据协会实际用途、数据处理地区和适用要求确认告知及同意安排，记录结论。新增采集方式前复核。
4. **网站数量**：Hobby 仅 1 个网站；**预览站不得在 Umami 另建网站**，统一用第二/第三闸门隔离（见第 1 章）。
5. **最小权限角色**：Hobby 无团队席位，账号即管理员。设置强密码并开启可用范围内最强的登录保护；账号凭据只存协会密码管理器，不进聊天记录/代码库。
6. **禁止项**：严禁使用 `umami.identify`（会识别用户且增加计费事件）；自定义事件属性控制在 **≤3 个（含 `page_path`）**，与 ROOT-18 契约一致。

### 4.2 数据保留与归档 SOP（应对 6 个月保留 + 无 API）

Umami Hobby **无 API**，只能 Dashboard 手动导出，因此必须制度化：

1. **周期**：每月导出一次；每次换届前强制导出一次。
2. **操作**：Umami Dashboard → 选定网站 → `Settings` / 数据页 → `Export` → 下载 **gzip CSV**。
3. **归档**：文件命名 `umami-root-web-YYYYMM.csv.gz`，上传协会公共网盘「官网数据归档」目录，登记日期、导出人、时间范围。
4. **验收**：归档文件可正常解压且含有效行；目录清单中最新一份距今不超过一个月。
5. **配额巡检**：每月查看 Dashboard 事件量；达到 **80K/月（100K 的 80%）** 触发预警，排查重复上报并按需升级；超过 100K 会暂停采集至次月，需重新巡检。

### 4.3 账号归属与换届权限交接（高校社团年度换届专用）

**账号归属硬规则**

- Umami 账户必须用**协会公共邮箱**注册（如 `xxx@协会域名` 或专门申请的公共邮箱），**禁止用任何个人的私人邮箱**。公共邮箱本身也使用强密码并纳入协会密码管理器统一保管。
- 禁止把凭据写在代码、`.env` 提交物、工单评论或群聊中。

**离任管理员权限收回 checklist**

- [ ] 在公共邮箱/密码管理器中确认管理员仍掌握该邮箱访问权；若离任者是邮箱注册人，先完成邮箱控制权转移。
- [ ] 修改 Umami 账户密码（在公共邮箱可控的前提下），并更新密码管理器记录。
- [ ] 移除离任者对公共邮箱的转发/恢复邮箱/应用授权等二次访问途径。
- [ ] 若曾配置任何共享账号或 API Token（Hobby 一般无），一并吊销。
- [ ] 确认离任者浏览器本地的 `umami.disabled` / 保存的登录态不影响站点（那是个人浏览器状态，无需处理，但要避免其误以为还能管理后台）。

**新任管理员交接 checklist**

- [ ] 移交：Umami 账户（公共邮箱 + 密码管理器条目）、站点 UUID、所选数据区域、6 个 Repository Variables 的含义与当前值、`.github/workflows/deploy-pages.yml` 注入位置。
- [ ] 移交：协会公共网盘「官网数据归档」目录及最近一次 gzip CSV 归档。
- [ ] 新任人按第 1 章复核三类环境隔离、按 2.2 复核停采验收、按第 3 章演练一次回退（在预览环境）。
- [ ] 新任人在 Umami Dashboard 用公共邮箱登录成功，并确认可查看实时数据与导出。
- [ ] 更新本文档「责任人 / 变更记录」栏。

**自托管 Umami 扩展的额外交接项（仅当协会自备服务器时）**

- [ ] 服务器所有权与续费责任人、SSH/面板凭据（存密码管理器）。
- [ ] 操作系统/依赖**升级计划**与执行人；**备份策略**（数据库定时备份 + 恢复演练记录）。
- [ ] **HTTPS 证书**申请与续期责任人。
- [ ] 数据库/Umami 版本、迁移与 `VITE_UMAMI_SCRIPT_URL` 切换记录。
- [ ] 服务器停机/故障时的应急停采与回退路径（回退到脚本不注入即可停采）。
- [ ] 明确「换届后运维责任由谁承接」，否则不得启用自托管扩展方案。

### 4.4 上线前合规与可达性复核清单（每次新上线/换届后）

- [ ] **校园网/国内网络复测**：在校园网环境下打开生产页，确认 `cloud.umami.is/script.js` 可达、上报正常；若不可达，按 ROOT-20 基线记录并评估切备选/自托管。
- [ ] **配额/计费核对**：按月 PV + 4 × 自定义事件总数试算月事件量，确认 ≤80K 预警线；核对自定义事件属性 ≤3 个（含 `page_path`）、无 `umami.identify`、无 PII 字段。
- [ ] **PII 红线复核**：所有事件 payload 无姓名、学号、手机号、邮箱、微信/QQ 号、精确 IP、表单明文或 URL query 敏感参数；外链仅采集主机名/脱敏值（与 ROOT-18 规范一致）。
- [ ] **账号合规性**：Umami 账户为协会公共邮箱；密码在密码管理器；归档目录可访问。
- [ ] **广告拦截丢数预期与交叉估算**：Umami Cloud 默认域命中 EasyPrivacy/uBO/AdGuard 规则，安全协会受众拦截率可能偏高；上线后用另一计数或交叉对照估算丢数比例，并在月报中注明（无法本地量化）。
- [ ] **Git Bash 环境提示（Windows）**：在 Git Bash 中执行本地构建/预览时，无需手传 `VITE_BASE`（默认回退 `/root-web/`）；若确需传以 `/` 开头的环境变量，必须加前缀 `MSYS_NO_PATHCONV=1`，防止 MSYS 将其改写为 `D:/git/Git/root-web`。
- [ ] **开关可用性**：按 2.1 演练一次全局停采并验收，确认可一键恢复。

---

## 5. 责任人与变更记录

| 项               | 当前值（由接手人填写）                                                      |
| ---------------- | --------------------------------------------------------------------------- |
| SOP 版本         | v1.0.1（官网 V1.1 落地）                                                    |
| 配套规范         | ROOT-18《官网埋点规范 v1》                                                  |
| 定案方案         | Umami Cloud Hobby（$0）；备选 PostHog Cloud 免费档；扩展自托管 Umami（MIT） |
| 当前管理员       | 待协会指定（公共邮箱）                                                      |
| 推荐配置记录位置 | 协会公共网盘 / 密码管理器                                                   |
| 最近数据归档     | 待首次导出后填写                                                            |

| 日期       | 变更内容                                                                                                               | 操作人               | 影响模块         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | ---------------- |
| 2026-12-18 | 初版建立，依据统筹定案口径与 ROOT-14/16 事实                                                                           | CodeBuddy（ROOT-21） | 全部             |
| 2026-12-18 | v1.0.1 合入 Stage 5（ROOT-22/ROOT-19）终审修补：同步路径段边界、对齐实际挂载回退清单、补齐拦截丢数风险与 Git Bash 提示 | 反重力（汇总终审）   | §0.3 / §3 / §4.4 |

---

**V1.1 落地说明**：本 SOP 随仓库维护。真实生产状态以部署与后台验收记录为准。
