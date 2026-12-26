import { drawOptions, generateQuestions, groupByUnit } from '../src/pages/Quiz/context.mjs'
import { expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:5174'
const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8')
const readings = Array.from({ length: 8 }, (_, i) => [1, 2].map((part) => [i + 1, part])).flat()
const dictionaries = await Promise.all(
  readings.map(async ([unit, part]) => JSON.parse(await read(`public/dicts/zju-english-3-unit-${unit}-reading-${part}.json`))),
)
const ids = dictionaries.flatMap((words, i) => words.map((word) => readings[i].join('.') + ':' + word.name.trim().toLowerCase()))
const vocabulary = new Set(ids.map((id) => id.split(':')[1]))
const choice = generateQuestions(await read('src/pages/Quiz/contexts.txt'), dictionaries)
const completion = generateQuestions(await read('src/pages/Quiz/completion.txt'), dictionaries, 'completion')
const sentences = new Set()
for (const questions of [choice, completion]) {
  const units = groupByUnit(questions)
  assert.equal(units.length, 8)
  for (const { unit, groups } of units) {
    assert.ok(groups.every((items) => items.length > 0 && items.length <= 10))
    assert.deepEqual(
      groups
        .flat()
        .map((item) => item.id)
        .sort(),
      ids.filter((id) => id.startsWith(unit + '.')).sort(),
    )
  }
  for (const item of questions) {
    assert.equal(item.sentence.split('____').length, 2)
    assert.ok(!sentences.has(item.sentence), item.sentence)
    sentences.add(item.sentence)
    if (questions === choice) {
      const options = drawOptions(item)
      assert.equal(new Set(options).size, 4)
      assert.deepEqual(
        options.filter((option) => vocabulary.has(option)),
        [item.answer],
      )
    } else {
      assert.match(item.meaning, /\p{Script=Han}/u)
      assert.doesNotMatch(item.meaning, new RegExp('\\b' + item.answer + '\\b', 'i'))
    }
  }
}
console.log('PASS', ids.length, 'entries per mode,', sentences.size, 'unique sentences across all 8 units')
const prompt = (item) => item.sentence.replace('____', item.answer[0] + '____')
const byPrompt = new Map(completion.map((item) => [prompt(item), item]))
const completionKey = 'zju-sentence-completion-v1'
const choiceKey = 'zju-meaning-in-context-v1'

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
try {
  {
    const page = await browser.newPage()
    await page.goto(`${baseURL}/quiz`)
    await page.getByRole('link', { name: /Meaning in context/ }).click()
    await page.getByRole('radio', { name: 'Unit 5' }).click()
    await page.getByRole('link', { name: /第 6 组/ }).click()
    const options = page.getByRole('radio')
    const submit = page.getByRole('button', { name: '提交答案' })
    await expect(submit).toBeDisabled()
    await page.keyboard.press('Enter')
    await expect(submit).toBeDisabled()
    await page.keyboard.press('ArrowUp')
    await expect(options.nth(3)).toBeChecked()
    await page.keyboard.press('ArrowDown')
    await expect(options.first()).toBeChecked()
    await options.nth(2).check()
    await page.keyboard.press('ArrowUp')
    await expect(options.nth(1)).toBeChecked()
    await page.keyboard.down('Enter')
    await page.keyboard.down('Enter')
    await page.keyboard.up('Enter')
    await expect(page.getByRole('status')).toContainText(/回答正确|回答错误/)
    await page.keyboard.press('ArrowDown')
    await expect(options.nth(1)).toBeChecked()
    await page.keyboard.press('Enter')
    await expect(submit).toBeDisabled()
    await page.reload()
    await expect(page.getByText('2 / 10', { exact: true })).toBeVisible()
    for (let i = 1; i < 10; i++) {
      await page.keyboard.press('ArrowDown')
      await expect(options.first()).toBeChecked()
      await page.keyboard.press('Enter')
      await expect(page.getByRole('button', { name: i === 9 ? '查看结果' : '下一题' })).toBeVisible()
      await page.keyboard.press('Enter')
    }
    await expect(page.getByRole('heading', { name: '练习完成' })).toBeVisible()
    await page.getByRole('button', { name: '返回分组' }).click()
    const finished = page.getByRole('link', { name: /第 6 组/ })
    await expect(finished).toContainText('查看结果')
    await finished.click()
    const retry = page.getByRole('button', { name: '重新测试' })
    await retry.click()
    const group = groupByUnit(choice)[4].groups[5]
    const seen = new Set()
    for (let i = 0; i < group.length; i++) {
      await expect(submit).toBeDisabled()
      const sentence = await page.locator('#quiz-sentence').textContent()
      const item = group.find((q) => q.sentence === sentence)
      assert.ok(item && !seen.has(item.id), 'Retest must draw each question from the same group exactly once')
      seen.add(item.id)
      await expect(options).toHaveCount(4)
      const correct = await options.evaluateAll(
        (inputs, answer) => inputs.findIndex((input) => input.getAttribute('aria-label').endsWith('. ' + answer)),
        item.answer,
      )
      assert.ok(correct >= 0)
      for (let j = 0; j <= correct; j++) await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      await expect(page.getByRole('status')).toContainText('回答正确')
      await page.keyboard.press('Enter')
    }
    await expect(page.getByText('答对 10 / 10 题')).toBeVisible()
    await expect(page.getByRole('heading', { name: '错题回顾' })).toHaveCount(0)
    await page.reload()
    await expect(page.getByText('答对 10 / 10 题')).toBeVisible()
    await page.getByRole('link', { name: '下一组' }).click()
    await expect(page.getByText('Unit 5 · 第 7 组')).toBeVisible()
    await page.close()
    console.log('PASS context quiz keyboard navigation, mixed input, held Enter, resume and retest scoring')
  }

  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(baseURL + '/quiz')
    const vocabLink = page.getByRole('link', { name: /Vocabulary/ })
    const fillLink = page.getByRole('link', { name: /Sentence Completion/ })
    await expect(vocabLink).toHaveCount(1)
    await expect(fillLink).toHaveCount(1)
    await expect(page.getByRole('radio')).toHaveCount(0)
    const units = groupByUnit(completion)
    const group = units[4].groups[5]
    const previous = { [group[0].id]: group[0].answer }
    await page.evaluate(
      ({ choiceKey, previous }) => {
        localStorage.setItem(choiceKey, JSON.stringify(previous))
        localStorage.setItem('zju-quiz-completed-v1', JSON.stringify(Object.values(previous)))
      },
      { choiceKey, previous },
    )
    await fillLink.click()
    const theme = page.getByRole('button', { name: '开关深色模式' })
    await theme.click()
    await expect(theme).toHaveAttribute('aria-pressed', 'true')
    const nav = page.getByRole('navigation', { name: '选择单元' })
    for (const { unit, words, groups } of units) {
      const tab = nav.getByRole('radio', { name: 'Unit ' + unit, exact: true })
      await tab.click()
      await expect(tab).toBeChecked()
      await expect(page.getByText('已完成 0 / ' + words.length + ' 题')).toBeVisible()
      await expect(page.getByRole('link', { name: /第 \d+ 组/ })).toHaveCount(groups.length)
    }
    await nav.getByRole('radio', { name: 'Unit 5', exact: true }).click()
    const groupLink = page.getByRole('link', { name: /第 6 组/ })
    await groupLink.click()
    const input = page.getByRole('textbox', { name: /首字母/ })
    const sentence = page.locator('#quiz-sentence')
    const seen = new Set()
    let wrong
    for (let i = 0; i < group.length; i++) {
      await expect(input).toBeFocused()
      await expect(page.getByText(i + 1 + ' / ' + group.length, { exact: true })).toBeVisible()
      const item = byPrompt.get(await sentence.textContent())
      assert.ok(group.includes(item) && !seen.has(item.id), 'Expected an unattempted question from the selected group')
      seen.add(item.id)
      await expect(page.locator('label[for=quiz-answer]')).toContainText(item.meaning)
      if (i === 1) wrong = item
      await input.fill(i === 1 ? 'wronganswer' : ' ' + item.answer.toUpperCase() + ' ')
      await page.keyboard.press('Enter')
      await expect(page.getByRole('status')).toContainText(i === 1 ? '正确答案：' + item.answer : '回答正确')
      await expect(sentence).toHaveText(item.sentence.replace('____', item.answer))
      if (i === 1) await page.reload()
      else await page.keyboard.press('Enter')
    }
    await expect(page.getByRole('heading', { name: '错题回顾' })).toBeVisible()
    await expect(page.getByText('答对 9 / 10 题')).toBeVisible()
    await expect(page.getByText(wrong.sentence, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: '返回分组' }).click()
    await expect(groupLink).toContainText('查看结果')
    await groupLink.click()
    const retry = page.getByRole('button', { name: '重新测试' })
    await retry.click()
    await expect(input).toHaveValue('')
    await input.fill('abandoned')
    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: '退出重测' }).click()
    await expect(groupLink).toContainText('答对 9 题')
    await groupLink.click()
    await expect(page.getByText(wrong.sentence, { exact: true })).toBeVisible()
    await retry.click()
    const retried = new Set()
    for (let i = 0; i < group.length; i++) {
      await expect(input).toBeFocused()
      await expect(page.getByText(i + 1 + ' / ' + group.length, { exact: true })).toBeVisible()
      const item = byPrompt.get(await sentence.textContent())
      assert.ok(item && seen.has(item.id) && !retried.has(item.id))
      retried.add(item.id)
      await input.fill(item.answer)
      await page.keyboard.press('Enter')
      await expect(page.getByRole('status')).toContainText('回答正确')
      if (i === 2) await page.reload()
      else await page.keyboard.press('Enter')
    }
    await expect(page.getByText('答对 10 / 10 题')).toBeVisible()
    await page.getByRole('button', { name: '返回分组' }).click()
    await expect(groupLink).toContainText('答对 10 题')
    await expect(page.getByText('已完成 10 / ' + units[4].words.length + ' 题')).toBeVisible()
    await page.getByRole('link', { name: 'Unit 5–8' }).click()
    await expect(input).toBeVisible()
    const random = byPrompt.get(await sentence.textContent())
    assert.ok(random.unit >= 5 && !seen.has(random.id))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'quiz overflows viewport')
    await page.getByRole('link', { name: '返回小测' }).click()
    await expect(theme).toHaveAttribute('aria-pressed', 'true')
    await vocabLink.click()
    await nav.getByRole('radio', { name: 'Unit 5', exact: true }).click()
    await expect(page.getByText('已完成 1 / ' + units[4].words.length + ' 题')).toBeVisible()
    assert.deepEqual(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), choiceKey), previous)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(
      'PASS completion keyboard, answer review, retry exit and reload, persistent independent progress and random range',
      width + 'px',
    )
  }

  {
    const page = await browser.newPage()
    const done = Object.fromEntries(completion.slice(0, -1).map((item) => [item.id, item.answer]))
    const last = completion.at(-1)
    await page.addInitScript(
      ({ done, key }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(done))
      },
      { done, key: completionKey },
    )
    await page.goto(baseURL + '/sentence-completion?range=all')
    await expect(page.locator('#quiz-sentence')).toHaveText(prompt(last))
    await page.locator('#quiz-answer').fill(last.answer)
    await page.getByRole('button', { name: '提交答案' }).click()
    await page.getByRole('button', { name: '查看结果' }).click()
    await expect(page.getByText('答对 1 / 1 题')).toBeVisible()
    const retry = page.getByRole('button', { name: '重新测试' })
    await retry.click()
    await expect(page.locator('#quiz-sentence')).toHaveText(prompt(last))
    await expect(page.locator('#quiz-answer')).toHaveValue('')
    await page.locator('#quiz-answer').fill('missed')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    await expect(page.getByText('答对 0 / 1 题')).toBeVisible()
    assert.deepEqual(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), completionKey), { ...done, [last.id]: 'missed' })
    await page.reload()
    await expect(page.getByText(/当前范围的题目已全部完成/)).toBeVisible()
    await retry.click()
    await expect(page.getByText('1 / 10', { exact: true })).toBeVisible()
    await expect(page.locator('#quiz-answer')).toBeFocused()
    await page.close()
    console.log('PASS single-item retest, progress isolation and retest after range exhaustion')
  }

  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    await page.addInitScript(() => {
      localStorage.setItem('zju-practice-guide-seen-v1', 'true')
      localStorage.setItem('zju-quiz-intro-seen-v1', 'true')
      localStorage.setItem('zed-motion-hint-seen-v1', 'true')
      localStorage.setItem('lastSeenRelease', JSON.stringify('0.5.0'))
      localStorage.setItem('currentDict-zju-english3', JSON.stringify('zju-ja-b1-unit-15'))
      localStorage.setItem('hideWordLength', 'false')
    })
    await page.route('**/dicts/zju-ja-b1-unit-15.json', (route) =>
      route.fulfill({
        json: [
          { name: 'ボート', trans: ['名 小船'], acceptedAnswers: ['ボート'] },
          { name: 'ベンチ', trans: ['名 长椅'], acceptedAnswers: ['ベンチ'] },
        ],
      }),
    )
    await page.goto(baseURL)
    const input = page.getByRole('textbox', { name: '单词默写输入' })
    await expect(input).toBeVisible()
    await input.fill('ボート')
    const measurements = await input.evaluate((element) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const style = getComputedStyle(element)
      ctx.font = `${style.fontSize} ${style.fontFamily}`
      return {
        available: element.clientWidth - 8,
        required: ctx.measureText('ボート').width,
        scrollHeight: element.scrollHeight,
        height: element.clientHeight,
      }
    })
    assert.ok(measurements.available >= measurements.required, JSON.stringify(measurements))
    assert.ok(measurements.scrollHeight <= measurements.height + 1, JSON.stringify(measurements))
    await context.close()
    console.log(`PASS Japanese horizontal input ${width}px`)
  }
} finally {
  await browser.close()
}
