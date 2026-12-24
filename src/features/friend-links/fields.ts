import {
  friendLinkSchema,
  limits,
  type FriendLinkData,
} from '../../../shared/friendLink'
import type { Field } from '../../components/form'
import { site } from '../../content/site'

const copy = site.links.application
const labels = copy.fields

const configuration: (Field & { name: keyof FriendLinkData })[] = [
  {
    ...labels.name,
    name: 'name',
    type: 'text',
    required: true,
    maxLength: limits.name,
  },
  {
    ...labels.url,
    name: 'url',
    type: 'url',
    required: true,
    maxLength: limits.url,
  },
  {
    ...labels.category,
    name: 'category',
    type: 'select',
    required: true,
    half: true,
  },
  {
    ...labels.email,
    name: 'email',
    type: 'email',
    required: true,
    half: true,
    maxLength: limits.email,
  },
  {
    ...labels.description,
    name: 'description',
    type: 'textarea',
    required: true,
    maxLength: limits.description,
    showCount: true,
  },
  {
    ...labels.logo,
    name: 'logo',
    type: 'url',
    maxLength: limits.url,
  },
  {
    ...labels.reciprocal,
    name: 'reciprocal',
    type: 'url',
    maxLength: limits.url,
  },
  {
    name: 'consent',
    type: 'checkbox',
    label: copy.consent,
    required: true,
  },
]

export const fields: Field[] = configuration.map((field) => ({
  ...field,
  validate(value) {
    const result = friendLinkSchema.shape[field.name].safeParse(value)
    if (!result.success) {
      if (field.type === 'url') return copy.errors.url
      return result.error.issues[0].message
    }
  },
}))
