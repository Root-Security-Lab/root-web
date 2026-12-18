# 官网埋点工程规范 v1.0.1

适用于官网路由、埋点模块、业务组件、内容 ID、部署配置及后台运营。修改前读 [事件字典](../docs/analytics-events-v1.md)、[接入指南](../docs/analytics-production-integration-guide.md) 和 [治理 SOP](../docs/analytics-governance-sop-v1.md)。

## 事件与代码契约

- `src/lib/analytics-contract.ts` 是事件名称、属性、枚举与业务白名单的类型契约。新增、废弃或变更事件须同步本规范、事件字典、契约、实际调用和后台报表，记录口径及版本；禁止私自重命名。
- 自定义事件使用 `snake_case`，首期恰好 3 个业务属性（含 `page_path`）。页面访问使用 Umami 原生 pageview，禁止另建 `page_view`。
- 业务组件统一调用 `src/lib/analytics.ts` 的业务函数。仅真实导航或点击触发，路由监听统一挂载在 `SiteLayout`。新增页面、CTA、奖项、友链先核对相应白名单与事件点位。
- `page_path` 与 Umami `url` 归一化为七个正式页面之一，清除 basename、query、hash；排除 `/join` 中间态、404、仅 query/hash 变化。正式页经 404 返回时重新计数。
- 首页奖项点击表示对奖项的关注及锚点跳转，奖项页卡片点击表示打开详情。协会 CTA 衡量了解意愿，实际入会须使用未来独立的真实报名事件。

## 环境、隐私和可靠性

- 仅生产构建的主开关开启、网站 UUID 已配置、真实主机名及完整路径段白名单匹配时异步注入 Umami。开发与预览默认停采，debug 只记录本地日志。禁止静态模板注入跟踪脚本。
- 追踪脚本关闭自动采集、排除 query/hash、尊重 DNT，使用 `data-domains` 兜底。禁止 identify、distinct ID、session data、录屏、错误采集及额外自动采集。
- 禁止向统计平台发送姓名、学号、联系方式、精确地址、表单值、敏感 URL 参数等个人信息。当前页面路径必须在白名单内，外链仅允许契约所列主机名，外部 referrer 仅保留来源 origin，站内 referrer 仅保留合法归一化路径。
- 在触发时固化当前页面、标题、来源和事件参数；脚本加载及请求等待上限 8 秒，等待队列最多 100 条。加载失败清理队列，同目标点击 1000ms 内去重，采集异常不得改变交互行为。

## 发布验收与运营

- 覆盖 7 页、5 个 CTA、10 个奖项点击和 6 个外链，验证 SPA、StrictMode、404 返回、重复点击、轮播及弹窗非目标动作。
- 验证生产关闭、预览和本地 debug 均零真实请求；模拟脚本失败、延迟加载和网络超时。校验预渲染 HTML 无经典跟踪脚本。
- 真实采集启用前确认协会账号、网站 UUID、校园网可达性、Usage 计费和后台接收情况。通过 `npm run validate:content`、`npm run lint`、`npm run build` 后按送审清单复核。
- 运营看板默认私有；每月核对用量并导出归档，80K 额度预警，换届遵守治理 SOP。变更部署变量后必须重新构建部署。
