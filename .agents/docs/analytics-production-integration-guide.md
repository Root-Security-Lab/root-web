# root-web 官网 Umami 生产接入与本地验证指南 v1.0.1

本指南以项目内实际实现为准。配套文件为 [工程规范](../rules/icc-analytics.md)、[事件字典](analytics-events-v1.md)、[数据治理 SOP](analytics-governance-sop-v1.md) 和 `src/lib/analytics-contract.ts`。

## 1. 代码与配置

- `src/lib/analytics-contract.ts` 定义事件、枚举、URL 归一化和查表映射。
- `src/lib/analytics.ts` 负责环境闸门、脚本加载、路径去重、点击节流、上下文及 URL 隐私过滤、队列与异常隔离。
- `src/components/analytics/AnalyticsPageTracker.tsx` 监听 SiteLayout 的 pathname，组件无可见 UI。
- 业务事件由 HomeCta、Hero、Nav、AwardsPage、HomeAwardsStrip、LinksPage 调用公共函数。
- `.env.example`、`.env.production` 与 GitHub Actions 变量见治理 SOP。生产 npm 依赖零新增，禁止在 index.html 静态嵌入分析脚本。

## 2. 本地验证

在 web 目录执行：

```powershell
npm run validate:content
npm run lint
npm run build
```

默认构建停采。预览七个页面并检查 Network：无 Umami 脚本下载、上报请求或解析出的 data-website-id 节点。dist/index.html、dist/404.html、dist/join/index.html 无经典追踪脚本。

PowerShell 本地 debug：

```powershell
$env:VITE_ANALYTICS_ENABLED='false'
$env:VITE_ANALYTICS_DEBUG='true'
npm run dev
```

或同样设置变量后执行 npm run build、npm run preview。打开 localhost 的 /root-web/，查看控制台 [analytics:debug] 或 window.**ANALYTICS_DEBUG_LOG**。日志为包含 kind 和 payload 的有界数组，payload.url、title、referrer 为内置字段，点击时附加 name 和 data；只在 data 内计算三个自定义属性。

按事件字典验证 7 页访问、5 个 CTA、10 个奖项点击、6 个外链；另验证 StrictMode、/join 跳转、404 返回、query/hash 变化、1000ms 内重复点击、奖项轮播和弹窗翻页等非目标行为。模拟脚本延迟、加载失败、请求超时，确认上报路径、标题、来源在触发时固化。等待队列限 100 条，加载与单次请求等待上限 8 秒。

## 3. 后台初始化

协会管理员登录 [Umami Cloud](https://cloud.umami.is/)。Hobby 方案只有一个网站、每月 100K 计费单位、六个月留存，无团队席位和查询 API。核对协会公共邮箱和账号归属，然后在 Websites 中添加官网，域名填写 root-security-lab.github.io，复制站点 UUID（公共追踪标识）。

在 Boards 创建私有的网站看板「协会官网数据总览」，放置指标栏（PV、访客、跳出率、停留时间）、访问趋势、页面、来源、设备及事件统计。常用日期范围 7/30/90 天。三个自定义事件在 Events 的 Properties 页按对应字段细分；看板组件无法配置该维度时使用属性面板。

在 Funnel 中创建四个漏斗，窗口 60 分钟，默认关闭 Strict order：

| 名称     | 步骤                                      |
| -------- | ----------------------------------------- |
| 协会了解 | URL / → join_cta_click → URL /about/      |
| 友链引导 | URL / → join_cta_click → URL /links/      |
| 荣誉关注 | URL / → award_detail_click → URL /awards/ |
| 外部引流 | URL /links/ → outbound_link_click         |

漏斗采用 URL 和事件名称；具体 CTA、奖项与链接拆分使用事件属性视图。协会 CTA 表示了解意向，首页奖项卡片表示锚点访问意向。

## 4. 生产接入与验收

在 GitHub Repository Settings → Secrets and variables → Actions → Variables 配置治理 SOP 的六项变量。网站 UUID 取自后台，生产 debug 保持 false。主开关设为 true 后重新运行正式 Pages 工作流。初始提交默认停采，真实启用前确认网站归属和管理员。

校园网无代理访问生产地址，核对 script.js 和实际采集接口可达性。受控操作发送一个原生 pageview 和一个带三属性的自定义事件，从实时数据和 Events 属性面板确认接收，在 Usage 核对计费增量 +1 和 +4。记录测试访问时间范围。

检查同主机非白名单路径 /root-web-preview/、空 UUID、主开关关闭、本地及预览均不请求统计脚本。验证脚本延迟或拦截时官网正常使用，审查实际请求体内 URL、referrer 和自定义字段无敏感参数。

停采时将 VITE_ANALYTICS_ENABLED 改为 false 并重跑 Pages 工作流；用新浏览器验证零分析请求及无脚本节点。停采验证结论记录在交接材料中。

## 5. 月度运维

每月检查 Usage（80K 预警）、导出归档，并记录浏览器拦截导致的统计缺失。交接、回退及迁移见治理 SOP。自托管迁移须核对新脚本地址和目标网站 UUID，并重新验证白名单。
