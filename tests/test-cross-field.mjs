import assert from 'node:assert/strict'

export async function testCrossField(page) {
  const consent = page.locator('#friend-link [name=consent]')
  const contact = page.locator('[data-form-id="demo-contact"]')
  const topic = contact.locator('[name=topic]')
  const message = contact.locator('[name=message]')
  const invalid = (input) => input.getAttribute('aria-invalid')

  await consent.focus()
  await consent.press('Tab')
  assert.equal(await invalid(consent), 'true', '未勾选的必填框失焦应报错')
  await consent.check()
  assert.equal(await invalid(consent), 'false', '勾选后应立即消除错误')
  await page.getByRole('button', { name: '填写表单', exact: true }).click()

  await topic.fill('示例主题')
  assert.equal(await invalid(message), 'false', '未触碰字段不应提前报错')
  await message.fill('示例主题')
  await message.blur()
  assert.equal(await invalid(message), 'true', '内容与主题相同时应报错')
  await topic.fill('更正主题')
  assert.equal(await invalid(message), 'false', '依赖字段修正后应立即清除错误')
  await topic.fill('示例主题')
  assert.equal(await invalid(message), 'true', '依赖字段变化后应重新校验')

  await topic.fill('更正主题')
  await contact.locator('button[type=submit]').click()
  await contact.locator('.form-feedback[data-state=success] button').click()
  await topic.fill('下一条留言')
  assert.equal(await invalid(message), 'false', '成功后应清空触碰记录')
  await topic.fill('')
}
