import {
  categories,
  friendLinkSchema,
  limits,
  type FriendLinkData,
} from '../../../shared/friendLink'
import type { Field } from '../../components/form'
import { site } from '../../content/site'

const configuration: (Field & { name: keyof FriendLinkData })[] = [
  {
    group: '网站信息',
    name: 'name',
    label: '网站 / 组织名称',
    type: 'text',
    required: true,
    maxLength: limits.name,
    placeholder: '例如：示例开源社团',
  },
  {
    name: 'url',
    label: '网站链接',
    type: 'url',
    required: true,
    maxLength: limits.url,
    placeholder: 'https://example.org',
    hint: '填写可以公开访问的 HTTP(S) 网站地址。',
  },
  {
    name: 'category',
    label: '站点类型',
    type: 'select',
    required: true,
    half: true,
    placeholder: '请选择站点类型',
    options: categories,
  },
  {
    name: 'email',
    label: '联系邮箱',
    type: 'email',
    required: true,
    half: true,
    placeholder: 'contact@example.org',
    maxLength: limits.email,
  },
  {
    name: 'description',
    label: '网站简介',
    type: 'textarea',
    required: true,
    placeholder: '简要介绍你的网站、组织或技术方向。',
    hint: '建议说明与协会的技术方向或合作关联。',
    maxLength: limits.description,
    showCount: true,
  },
  {
    group: '补充信息（选填）',
    name: 'logo',
    label: 'Logo 链接',
    type: 'url',
    placeholder: 'https://example.org/logo.png',
    maxLength: limits.url,
  },
  {
    name: 'reciprocal',
    label: '对方友链页面',
    type: 'url',
    placeholder: 'https://example.org/links',
    hint: '如已添加我们的链接，请提供对应页面。',
    maxLength: limits.url,
  },
  {
    name: 'consent',
    type: 'checkbox',
    label: site.links.application.consent,
    required: true,
  },
]

export const fields: Field[] = configuration.map((field) => ({
  ...field,
  validate(value) {
    const result = friendLinkSchema.shape[field.name].safeParse(value)
    if (!result.success) {
      if (field.type === 'url')
        return '请输入有效的 HTTP 或 HTTPS 链接，最多 500 个字符。'
      return result.error.issues[0].message
    }
  },
}))
