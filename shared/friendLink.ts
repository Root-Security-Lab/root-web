import { z } from 'zod'
import content from '../src/content/locales/zh-CN/links.json' with { type: 'json' }

const { errors, fields } = content.content.links.application
export const categories: readonly string[] = fields.category.options
export const limits = {
  name: 80,
  url: 500,
  email: 254,
  description: 300,
} as const

// Reject line breaks before trimming fields used in headers. Textarea lines are allowed.
const singleLine = z
  .string()
  .refine((v) => !/[\p{Cc}\u2028\u2029]/u.test(v), errors.singleLine)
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
  .max(limits.url, errors.urlLength)
  .refine(isWebAddress, errors.urlFormat)
const optionalWebAddress = z
  .union([z.literal(''), singleLine.pipe(webAddress)])
  .optional()
  .default('')

export const friendLinkSchema = z.strictObject({
  name: singleLine.pipe(
    z.string().min(1, errors.nameRequired).max(limits.name, errors.nameLength),
  ),
  url: singleLine.pipe(webAddress),
  category: singleLine.pipe(z.enum(categories, { error: errors.category })),
  email: singleLine.pipe(
    z
      .string()
      .max(limits.email, errors.emailLength)
      .pipe(z.email({ error: errors.emailFormat })),
  ),
  description: z
    .string()
    .trim()
    .min(1, errors.descriptionRequired)
    .max(limits.description, errors.descriptionLength),
  logo: optionalWebAddress,
  reciprocal: optionalWebAddress,
  consent: z.literal(true, { error: errors.consent }),
})
export type FriendLinkData = z.infer<typeof friendLinkSchema>
