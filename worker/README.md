# ROOT-23 友链邮件服务

本目录单独部署到 Cloudflare Workers。GitHub Pages 只提供表单页面，浏览器通过 HTTPS 请求 Worker。Worker 校验资料、预留申请编号并调用 Resend，收到有效的邮件 ID 后才返回成功。审核人员收到邮件后人工联系申请人，审核通过后再按官网流程更新友链。此服务没有公开查询或上架接口。

## 安装和本地验证

使用 Node.js 22.19+ 和 npm。从仓库根目录执行以下命令。共享的 Zod 规则来自 `../shared/friendLink.ts`，其依赖由根目录锁文件管理。

```sh
npm ci
cd worker
npm ci
npm run typecheck
npm test
npx wrangler d1 migrations apply DB --local
```

`npm test` 先执行 Wrangler 本地打包，再在 Miniflare 的 workerd 和临时 D1 上测试。测试使用合成资料，拦截全部出站邮件，并将发送地址替换为保留的 `.invalid` 域名。覆盖浏览器来源和预检、字段限制、邮件模板、并发去重、幂等键冲突、服务异常、超时、限流与恢复。测试结果只能证明本地流程，G3 另需目标邮箱的真实到件记录。

## 配置

| 名称                | 位置                             | 用途                                                                                           |
| ------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------- |
| `DB`                | Worker 的 D1 绑定                | 由 `migrations/0001_friend_links.sql` 创建两张表                                               |
| `RESEND_API_KEY`    | Worker Secret                    | 使用协会控制的 Resend 发送权限密钥，尽量限定发信域名                                           |
| `MAIL_FROM`         | Worker Secret                    | 已通过 Resend 验证的发信地址，仅配置单个邮箱                                                   |
| `MAIL_TO`           | Worker Secret                    | 仅配置 ROOT-23 指定的唯一审核收件邮箱，部署者与负责人核对原卡                                  |
| `HASH_SECRET`       | Worker Secret                    | 各环境独立生成的高熵随机值，至少 32 个字符，建议来自 32 字节随机源                             |
| `ALLOWED_ORIGINS`   | Worker Secret                    | 精确的页面来源，用逗号分隔。生产为 `https://root-security-lab.github.io`，无末尾斜线或项目路径 |
| `VITE_FORM_API_URL` | 官网构建时的 GitHub Actions 变量 | 公开的完整接口 URL，如 `https://form.example.org/api/friend-links`。留空时正式页面隐藏入口     |

公开仓库不保存真实收件地址、发送密钥、申请资料或账号标识。勿将 Secret 放入任何 `VITE_*`、终端命令参数、提交记录和预览源码。检查 Resend、D1 和邮箱的访问权限、处理地区、配额、费用、日志与留存策略。预览和生产使用独立的 Worker、数据库、来源及密钥。预览演示数据和邮箱样例只在本地生成。

## 部署与回滚

以下为获授权的运维操作，在 `worker/` 执行。采用独立的环境配置，保留仓库中全零的本地测试绑定。

1. 经负责人确认可用的 Cloudflare 账户和 Resend 已验证发信域名。由协会管理员在部署机完成 `npx wrangler login`。先部署用于真实联调的独立环境，产品验收通过后再启用生产。
2. 复制 `wrangler.json` 为忽略提交的 `wrangler.review.jsonc`，将 Worker 名称和数据库名称分别设置为该环境独有值，例如 `root-web-friend-links-review`。运行 `npx wrangler d1 create root-web-friend-links-review`，将返回的数据库 ID 写到该配置的 `d1_databases[0].database_id`。生产使用另一份 `wrangler.production.jsonc` 和独立数据库。
3. 核对环境后，执行下列操作。首次部署时缺少配置会拒绝发送。逐项交互式填入 Secret，来源最后设置。也可在 Cloudflare 控制台一次性配置并发布同一版本。

```sh
npx wrangler d1 migrations apply DB --remote --config wrangler.review.jsonc
npx wrangler deploy --config wrangler.review.jsonc
npx wrangler secret put RESEND_API_KEY --config wrangler.review.jsonc
npx wrangler secret put HASH_SECRET --config wrangler.review.jsonc
npx wrangler secret put MAIL_FROM --config wrangler.review.jsonc
npx wrangler secret put MAIL_TO --config wrangler.review.jsonc
npx wrangler secret put ALLOWED_ORIGINS --config wrangler.review.jsonc
```

4. 确认每小时整点清理任务已注册。将预览构建的 `VITE_FORM_API_URL` 指向该环境。浏览器从配置的来源访问 `/root-web/links/`，先核对预检和隐私，再按下文执行一次获准的真实到件测试。生产变量在批准上线后设置并重新构建。配置 Worker 不会自动发布官网。
5. 如需立即停用，撤销发送权限或在 Cloudflare 控制台停用 Worker 路由，清空官网 `VITE_FORM_API_URL` 并重新构建。回滚可恢复上一个兼容的 Worker 版本和 Pages 发布版本，保留 D1 去重记录和原有密钥，先核对邮件接收情况再恢复。首次迁移无需删除数据库。更换摘要密钥会使历史去重标识失效，轮换前应暂停提交并等去重窗口结束。

## 接口与故障处理

仅允许 `POST /api/friend-links` 和对应的 `OPTIONS` 预检。请求头提供 `Content-Type: application/json` 和随机 UUID v4 格式的 `Idempotency-Key`。资料从 JSON 正文读取，限 16 KiB。申请人无法传入发件人、收件人、抄送或自定义邮件头。浏览器侧无凭据请求，响应不缓存。

```json
{
  "name": "示例开源社团",
  "url": "https://example.org/",
  "category": "开源社区",
  "email": "contact@example.org",
  "description": "示例申请，仅供联合测试。",
  "logo": "",
  "reciprocal": "",
  "consent": true
}
```

| 响应                                               | 含义与处理                                                                                               |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 200，`{"status":"success","id":"FL-0123456789AB"}` | 服务已接收，或同一有效申请已被接收。显示原申请号并清空填写内容                                           |
| 400 / 403 / 404 / 405 / 413 / 415                  | 检查请求格式、来源、路径、长度和请求头                                                                   |
| 422，`status=error`                                | 校验未通过，`fieldErrors` 仅返回预设字段及通用提示                                                       |
| 409，`status=error`                                | 已使用的请求键配上不同内容，用户修改资料后应使用新键                                                     |
| 429，`status=rate_limited`                         | 读取跨域可见的 `Retry-After` 秒数，等待后重试原请求                                                      |
| 502 / 503，`status=error`                          | 上游拒绝、回执缺失或配置及数据库异常。保留填写内容，同一请求沿用原键。排查只核对状态、配置及受控服务记录 |
| 504，`status=error`                                | 发送超时。提示稍后重试，保留内容和相同请求键                                                             |

- Worker 使用 Cloudflare 提供的连接来源和小写化邮箱进行双重限额。来源 10 分钟 5 次，邮箱 1 小时 3 次。按首次计数开启固定窗口，新的发送尝试和失败重试计入限额。命中已完成记录直接返回。多次并发仍可能消耗次数。来源白名单仅限制浏览器跨域，不能替代限流。上线后监控配额，异常量增长时收紧边缘限流。
- D1 对请求键及规范化资料的带密钥摘要分别加唯一约束。原子写入抢占 20 秒发送租约，重复处理中请求返回 429。Resend 请求超时 8 秒，超时后以相同的申请编号、时间和 [Resend 幂等键](https://resend.com/docs/dashboard/emails/idempotency-keys) 重试。上游限流遵循其 `Retry-After`，缺失时用 60 秒。收到非空发送 ID 后还需完成 D1 更新，才向前端报告成功。
- 从生成编号算起，前 23 小时允许同一申请重试，最后一小时停止重发未确认的申请，以留出供应商去重安全余量。24 小时后可作为新申请处理。定时任务每小时删除过期数据，因此在线表中记录通常最多保留约 25 小时。数据库只存服务器生成的 ID、摘要、计数和处理状态时间。保留期不涵盖第三方提供的备份、收件箱和邮件服务商记录，运营方需独立配置其访问和清理策略。
- 共享规则校验邮箱、网址、枚举、长度、纯空白及同意。邮件头禁止换行，HTML 值转义，用户提供的网址按文本展示，服务端不抓取链接或 Logo。Worker 不打印请求、邮箱、正文、邮件回执或凭据，默认关闭 Worker 可观测性采集。

## 模板与真实到件验收

[邮件模板代码](src/mail.ts) 同时生成纯文本和 HTML。主题为 `[官网友链申请] 网站名称`，发件地址由服务端固定，Reply-To 使用已校验的申请人邮箱。正文含申请 ID、名称、链接、类型、简介、联系邮箱、Logo 链接、对方友链页面、用途同意和 UTC 提交时间。选填空值统一显示“未填写”。

1. 使用获授权的预览环境与合成资料。记录一次成功申请编号和测试时间。重试同一份资料，验证两次返回同一编号。
2. 由指定邮箱持有人按申请编号查找并确认仅一封。核对主题、正文十项、Reply-To 和可选字段占位。检查垃圾邮件及退信。仅有服务商 ID 无法证明到件。
3. 在受控测试环境模拟发送失败和超时，确认前端保留输入且不显示成功。切勿用真实申请人资料生成截图。
4. 在 ROOT-23 填写下列记录，附遮挡实际邮箱、个人资料、浏览器账号及其他邮件的截图。

| 证据项                                     | 记录           |
| ------------------------------------------ | -------------- |
| 预览地址、提交版本、时间与时区             | 留待实测       |
| 申请编号、收件箱到件时间与邮件数           | 留待收件人确认 |
| 主题、十项正文、Reply-To、空字段和重试去重 | 留待联调       |
| 脱敏到件截图和验收人                       | 尚未提供       |
