// The CTA, client route and static Pages entry must use the same switch.
export const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
export const applicationPath = accessKey ? '/links/apply' : undefined
