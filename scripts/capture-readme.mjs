import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:5174'
const output = new URL('../docs/assets/', import.meta.url)
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })

async function capture(name, path, { mobile = false, dark = false, clouds = false, prepare }) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1200, height: 760 },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
    colorScheme: dark ? 'dark' : 'light',
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(
      ({ version, clouds }) => {
        localStorage.setItem('zju-practice-guide-seen-v1', 'true')
        localStorage.setItem('zju-quiz-intro-seen-v1', 'true')
        localStorage.setItem('zed-motion-hint-seen-v1', 'true')
        localStorage.setItem('lastSeenRelease', JSON.stringify(version))
        localStorage.setItem('zed-study-background', JSON.stringify(clouds ? 'clouds' : 'gray'))
      },
      { version, clouds },
    )
    await page.goto(new URL(path, baseURL).href, { waitUntil: 'domcontentloaded' })
    await prepare(page)
    await page.mouse.move(0, 0)
    await page.evaluate(() => document.fonts.ready)
    if (clouds) await page.locator('.study-clouds').evaluate((img) => img.decode())
    await page.screenshot({ path: fileURLToPath(new URL(name + '.png', output)), animations: 'disabled', caret: 'hide' })
    console.log('Saved docs/assets/' + name + '.png')
  } finally {
    await context.close()
  }
}

try {
  await capture('dictation', '/', {
    clouds: true,
    async prepare(page) {
      await page.getByText('n. 企业家', { exact: true }).waitFor()
      await page.getByRole('button', { name: '开始', exact: true }).click()
      await page.getByRole('textbox', { name: '英文默写输入' }).fill('entrepreneur')
    },
  })
  await capture('vocabulary', '/meaning-in-context?unit=1&group=1', {
    mobile: true,
    async prepare(page) {
      await page.getByRole('radio').first().waitFor()
    },
  })
  await capture('completion', '/sentence-completion?unit=1&group=1', {
    mobile: true,
    dark: true,
    clouds: true,
    async prepare(page) {
      await page.getByRole('textbox', { name: /首字母/ }).waitFor()
    },
  })
  await capture('word-list', '/', {
    mobile: true,
    async prepare(page) {
      await page.getByRole('button', { name: '单词列表', exact: true }).tap()
      await page.getByRole('dialog').getByRole('listitem').first().waitFor()
    },
  })
} finally {
  await browser.close()
}
