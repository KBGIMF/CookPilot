import { test, expect, type Page } from '@playwright/test'
const click = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click()
async function demo(p: Page) {
  await p.goto('/')
  await click(p, '体验演示')
  await expect(p.getByText('17:20', { exact: true }).first()).toBeVisible()
  await click(p, '开始模拟烹饪')
}
test('delay 延时和刷新恢复', async ({ page: p }) => {
  await demo(p)
  await click(p, '跳到排骨延时')
  await expect(p.getByText('到点了，请检查')).toBeVisible()
  await p.waitForTimeout(420)
  await click(p, '再炖 8 分钟')
  const d = p.getByRole('dialog')
  await expect(d).toContainText('18:35')
  await expect(d).toContainText('18:19 → 18:24')
  await expect(d).toContainText('18:26 → 18:31')
  await click(p, '继续做饭')
  await p.reload()
  await expect(p.getByText('08:00')).toBeVisible()
  await click(p, '撤销上一步')
  await expect(p.getByText('预计 18:30 开饭')).toBeVisible()
})
test('planner 搜索和调整设备', async ({ page: p }) => {
  await p.goto('/')
  await p.getByRole('textbox').fill('黄瓜')
  await click(p, '凉拌黄瓜')
  await click(p, '查看菜单')
  await click(p, '增加份量')
  await p.getByRole('button', { name: /厨房设备.*调整/ }).click()
  await p.getByRole('checkbox').uncheck()
  await click(p, '完成设置')
  await click(p, '查看菜单')
  await expect(p.getByRole('dialog').getByText(/需要电饭煲/)).toBeVisible()
  await click(p, '移除电饭煲米饭')
  await click(p, '生成做饭计划')
  await click(p, '设备占用')
  await expect(p.getByText('炒锅1', { exact: true })).toBeVisible()
  await p.getByRole('button', { name: /备料清单/ }).click()
  await p.getByRole('checkbox').first().check()
  await click(p, '返回计划')
  await expect(p.getByText(/备料清单 1/)).toBeVisible()
})
test('cooking recovery 实际会话刷新和演示隔离', async ({ page: p }) => {
  await p.goto('/')
  await click(p, '查看菜单')
  await click(p, '改为现在开始')
  await click(p, '生成做饭计划')
  await click(p, '开始做饭')
  await click(p, '开始这一步')
  await expect(p.getByText('我完成了')).toBeVisible()
  await p.reload()
  await expect(p.getByText('我完成了')).toBeVisible()
  await click(p, '临时中断')
  await click(p, '保存并返回选菜')
  await click(p, '体验演示')
  await click(p, '退出演示')
  await click(p, '有一餐还在进行中，继续做饭')
  await click(p, '已检查现场，重新安排')
  await expect(p.getByText('我完成了')).toBeVisible()
})
test('offline 已缓存后断网重载', async ({ page: p, context }) => {
  await p.goto('/')
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await p.reload()
  await click(p, '体验演示')
  await click(p, '开始模拟烹饪')
  await expect(p.getByText('准备排骨和调料')).toBeVisible()
})
test('布局不溢出', async ({ page: p, browserName }) => {
  await p.goto('/')
  await expect(p.getByText('红烧排骨').first()).toBeVisible()
  for (const width of [320, 360, 390, 430, 768, 1440]) {
    await p.setViewportSize({ width, height: width > 800 ? 1000 : 844 })
    expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    if (browserName === 'chromium' && [1440, 390].includes(width))
      await p.screenshot({ path: '.tmp/home-' + width + '.png' })
  }
})
test('整餐最后五步，计时到点仍要人工确认', async ({ page: p }) => {
  await demo(p)
  const tap = async (name: string) => {
    await p.waitForTimeout(410)
    await click(p, name)
  }
  await tap('跳到排骨延时')
  await tap('再炖 8 分钟')
  await click(p, '继续做饭')
  await tap('快进')
  await expect(p.getByText('到点了，请检查')).toBeVisible()
  await tap('已检查')
  for (let i = 0; i < 5; i++) {
    await tap('开始这一步')
    await tap('快进')
    await tap('已确认完成')
  }
  await expect(p.getByText('演示完成')).toBeVisible()
  await expect(p.getByText(/18:35 完成/)).toBeVisible()
  await click(p, '重开演示')
  await expect(p.getByText('18:30', { exact: true }).first()).toBeVisible()
})
test('两页同步与清空本地记录', async ({ page: p, context }) => {
  await p.goto('/')
  const second = await context.newPage()
  await second.goto('/')
  await expect(second.getByRole('button', { name: '红烧排骨', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await click(p, '红烧排骨')
  await expect(second.getByRole('button', { name: '红烧排骨', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await click(second, '设置')
  await click(second, '清除本地数据')
  await click(second, '确认清除')
  await expect(p.getByRole('button', { name: '红烧排骨', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
