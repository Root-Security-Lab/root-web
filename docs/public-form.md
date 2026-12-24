# 公共表单接入指南

入口为 [src/components/form/index.ts](../src/components/form/index.ts)，完整类型见 [types.ts](../src/components/form/types.ts)。`PublicForm` 负责渲染、校验提示、焦点、状态切换、超时和重试。业务方提供文案、字段、验证函数与提交回调，托管服务执行自身的校验、反垃圾和限流策略。

## 用同一个组件创建另一份表单

下面的联络表单仅用于本地预览，提交回调只返回模拟编号。实际友链配置见 [fields.ts](../src/features/friend-links/fields.ts)，网络适配见 [submit.ts](../src/features/friend-links/submit.ts)。两份表单同页时给它们不同的 `formId`。

```tsx
import { PublicForm, type Field, type FeedbackCopy } from './components/form'

const fields: Field[] = [
  { name: 'topic', type: 'text', label: '主题', required: true, maxLength: 60 },
  {
    name: 'message',
    type: 'textarea',
    label: '留言',
    required: true,
    maxLength: 200,
    showCount: true,
    hint: '请勿填写个人敏感信息。',
    validate: (value) =>
      typeof value === 'string' && value.trim().length < 2
        ? '请至少填写两个字。'
        : undefined,
  },
]

const feedback: FeedbackCopy = {
  submitting: {
    title: '正在发送',
    description: '请稍候。',
    detail: '模拟发送',
    action: '发送中',
  },
  success: {
    title: '发送完成',
    description: '本地演示已结束。',
    detail: '编号 {id}',
    action: '返回填写',
  },
  error: {
    title: '发送失败',
    description: '请稍后再试。',
    detail: '已保留留言',
    action: '重新提交',
  },
  rate_limited: {
    title: '请求频繁',
    description: '请等待 {seconds} 秒。',
    detail: '已保留留言',
    action: '返回填写',
  },
}

export function ContactDemo() {
  return (
    <PublicForm
      formId="contact-demo"
      title="联络预览"
      description="本地模拟，不发送任何邮件。"
      fields={fields}
      initialValues={{ topic: '交流合作' }}
      submitLabel="发送留言"
      feedback={feedback}
      onSubmit={async () => ({ status: 'success', id: 'DEMO-001' })}
    />
  )
}
```

## 字段和布局

- `fields` 数组决定顺序。每项提供实例内唯一的 `name`、可见的 `label` 和 `type`。类型支持 `text`、`email`、`url`、`select`、`textarea`、`checkbox`。下拉列表由 `options` 给出允许的字符串。审核同意可配置为必选的复选框，初始值为 `false`。
- `group` 在该字段前插入分组标题。默认整行，连续的两个 `half: true` 字段在桌面并排，宽度不超过 800px 时按顺序单列。可配置 `placeholder`、`hint`、`required`、`disabled`、`maxLength` 和 `showCount`。
- `initialValues` 按字段名提供初始值，复选框用布尔值，其他字段用字符串。禁用的字段不参与提交。输入期间按 JavaScript 字符串长度显示计数，提交时对去除首尾空白的文本检查长度。超限会指出错误，避免粘贴长内容时被静默截断。
- `validate(value, values)` 接收当前字段原值和本表单所有原值。返回提示文字表示不通过，返回 `undefined` 继续通用必填、格式、长度和选项检查。字段失焦时校验，包含未勾选的必填框。输入变化后重新校验所有已失焦或已提交的字段，跨字段提示随之更新。提交时验证全部可用字段，首个错误获得焦点，错误通过 `aria-describedby` 关联。成功时清空已触碰记录。
- `submitHint` 是按钮旁的说明。反馈文案包含标题、描述、辅助信息和操作按钮四项，`{id}` 替换为回执编号，`{seconds}` 替换为等待秒数。文案需适应 V3 固定五行布局，390px 下检查换行、导航遮挡和键盘操作。

## 提交回调

`onSubmit(values, requestKey, signal)` 接收去除首尾空白后的值、当前逻辑请求的键和取消信号，返回 `Promise<FormResult>`。网络适配器须将 `signal` 交给请求，按业务协议生成申请编号并判断回执。申请编号供人工识别重复提交，无法保证跨请求去重。

| 状态           | 接口返回或触发条件                                            | 组件行为                                                        |
| -------------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| idle / invalid | 初始或字段错误                                                | 可编辑，错误就地展示，无网络请求                                |
| submitting     | 本地验证通过                                                  | 锁定输入与提交，显示进度，每个实例只允许一个在途请求            |
| success        | `{ status: 'success', id }`，服务确认接收且编号非空           | 清空输入和本次请求标识，展示编号，返回时聚焦首个可用字段        |
| error          | `{ status: 'error', message?, fieldErrors? }`、抛出错误或超时 | 保留输入，字段错误按名称显示，其他错误提供手动重试              |
| rate_limited   | `{ status: 'rate_limited', retryAfter, copy? }`               | 由适配器将 Retry-After 转成正秒数，倒计时期间禁止重提，期满恢复 |

可选的 `submissionGuard` 在字段与提交按钮之间插入 `control`，字段通过后调用 `validate()`。校验未通过时由该控件给出提示和焦点，阻止发送。业务层负责验证码过期和重置，验证码不参与申请编号计算。限流的可选 `copy` 可覆盖本次反馈文案，例如月额度耗尽。

可选的 `onStatusChange(status)` 仅报告当前状态，供本地预览同步工具栏，不包含用户填写的内容。

超时由 `timeoutMs` 控制，默认 15000 毫秒。可用 `timeoutMessage` 和 `retryReadyMessage` 定制超时及恢复提示。失败后再次提交相同的规范化数据会复用上次的键。修改数据再提交或成功后新建申请会得到新键。刷新或卸载会释放实例状态，跨会话可能重复投递，超时后不要自动重试。请在 HTTPS 或本地开发环境使用 `crypto.randomUUID()`。

业务适配器只返回可信的短文案和编号，不回显原始错误、邮箱或表单数据。禁止把表单值、请求标识写入 URL、浏览器存储、统计事件或日志。静态页面在脚本接管前禁用输入，正式页面不提供预览工具。

## 预览与验收

在本地开发服务器打开 `/root-web/form-preview.html`，切换四态，并在 390px 下对照 V3。在第二张表将主题与留言填成相同内容，移出留言框后只修改主题，确认留言错误立即消失。再填入第一张表的示例并模拟提交，确认第二张表的值、错误和按钮状态未变。键盘检查重点是首次错误定位、结果朗读、重试和返回填写。

`previewState`、`previewId`、`previewRetryAfter` 和 `previewAction` 仅由演示入口传入。预览状态和初始值只在挂载时读取，切换预览时使用新的 React `key`。预览回调不得连接真实服务。运行 [交互测试脚本](../scripts/test-friend-links.mjs) 可检查两实例隔离、限流恢复及反馈容器的图标、行位置和按钮基线。
