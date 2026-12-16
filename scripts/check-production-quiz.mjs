import { expect } from '@playwright/test'
import { chromium } from 'playwright'

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:5174'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()

try {
  await page.goto(baseURL)
  const intro = page.getByRole('dialog', { name: '来做一组小测吧' })
  await expect(intro).toBeVisible({ timeout: 20000 })
  await intro.getByRole('link', { name: '去小测' }).click()
  await expect(page.getByRole('link', { name: /Vocabulary/ })).toContainText('580', { timeout: 20000 })
  await expect(page.getByRole('link', { name: /Sentence Completion/ })).toContainText('580')
  await page.getByRole('link', { name: '返回默写' }).click()
  await page.reload()
  await expect(page.getByRole('link', { name: '小测专题' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.goto(baseURL + '/meaning-in-context?unit=5&group=6')
  const options = page.getByRole('radio')
  await expect(options).toHaveCount(4, { timeout: 15000 })
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText(/回答正确|回答错误/)
  await page.reload()
  await expect(page.getByText('2 / 10', { exact: true })).toBeVisible()
  await page.goto(baseURL + '/sentence-completion?unit=2&group=5')
  await expect(page.getByRole('textbox', { name: /首字母/ })).toBeVisible({ timeout: 15000 })
  console.log('PASS production quiz entry, both question banks, direct links and progress')
} finally {
  await context.close()
  await browser.close()
}
