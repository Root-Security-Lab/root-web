import type { FriendLinkData } from '../../../shared/friendLink'

// Web3Forms derives Reply-To from email. The dashboard owns the recipient.
// Keep the demo and the actual submission on the same ten-line template.
export function buildMail(data: FriendLinkData, id: string, time: string) {
  const rows = [
    ['申请 ID', id],
    ['网站名称', data.name],
    ['网站链接', data.url],
    ['站点类型', data.category],
    ['网站简介', data.description],
    ['联系邮箱', data.email],
    ['Logo 链接', data.logo || '未填写'],
    ['对方友链页面', data.reciprocal || '未填写'],
    ['同意审核用途', '是'],
    ['提交时间', time],
  ]
  return {
    subject: '[官网友链申请] ' + data.name,
    email: data.email,
    message: rows
      .map(
        ([label, value]) => label + '：' + value.replace(/\r\n?|\n/g, '\n  '),
      )
      .join('\n'),
  }
}
