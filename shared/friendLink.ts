import { z } from 'zod'

export const categories = [
  '高校 / 社团',
  '开源社区',
  '技术博客',
  '其他',
] as const
export const limits = {
  name: 80,
  url: 500,
  email: 254,
  description: 300,
} as const

// Reject line breaks before trimming fields used in headers. Textarea lines are allowed.
const singleLine = z
  .string()
  .refine((v) => !/[\p{Cc}\u2028\u2029]/u.test(v), '请勿输入换行符或控制字符。')
  .pipe(z.string().trim())

function isWebAddress(v: string) {
  if (!/^https?:\/\/[^/\\\s]/i.test(v) || /[\s\\]/u.test(v)) return false
  try {
    const url = new URL(v)
    return Boolean(url.hostname) && !url.username && !url.password
  } catch {
    return false
  }
}
const webAddress = z
  .string()
  .max(limits.url, '链接最多 500 个字符。')
  .refine(isWebAddress, '请输入有效的 HTTP 或 HTTPS 链接。')
const optionalWebAddress = z
  .union([z.literal(''), singleLine.pipe(webAddress)])
  .optional()
  .default('')

export const friendLinkSchema = z.strictObject({
  name: singleLine.pipe(
    z
      .string()
      .min(1, '请填写网站或组织名称。')
      .max(limits.name, '名称最多 80 个字符。'),
  ),
  url: singleLine.pipe(webAddress),
  category: singleLine.pipe(z.enum(categories, { error: '请选择站点类型。' })),
  email: singleLine.pipe(
    z
      .string()
      .max(limits.email, '邮箱最多 254 个字符。')
      .pipe(z.email({ error: '请输入有效的联系邮箱。' })),
  ),
  description: z
    .string()
    .trim()
    .min(1, '请填写网站简介。')
    .max(limits.description, '简介最多 300 个字符。'),
  logo: optionalWebAddress,
  reciprocal: optionalWebAddress,
  consent: z.literal(true, { error: '请同意审核用途后提交。' }),
})
export type FriendLinkData = z.infer<typeof friendLinkSchema>
