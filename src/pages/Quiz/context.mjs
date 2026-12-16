export const readings = Array.from({ length: 8 }, (_, index) => [1, 2].map((reading) => `${index + 1}.${reading}`)).flat()

/** @param {string} reading */
export function filename(reading) {
  const [unit, part] = reading.split('.')
  return `zju-english-3-unit-${unit}-reading-${part}.json`
}

// These sentences use a different sense or grammatical form from the glossary's short gloss.
const contextMeanings = new Map([
  ['1.2:attribute', 'v. 把……归因于……'],
  ['2.1:fretful', 'adj. 烦躁不安的'],
  ['2.1:singular', 'adj. 单数的'],
  ['2.2:snugly', 'adv. 严丝合缝地'],
  ['4.2:feminine', 'adj.（语法）阴性的'],
  ['4.2:maternal', 'adj. 母亲一方的'],
  ['6.2:grant', 'v. 准予，批准'],
  ['7.2:flesh', 'n. 果肉'],
  ['8.1:calculate', 'v. 计算'],
  ['8.2:desirable', 'adj. 值得拥有的，令人向往的'],
  ['8.2:slave', 'v. 拼命干活，辛苦劳作'],
])

const completionMeanings = new Map([
  ['4.2:feminine', 'adj. 女性的，女性特有的'],
  ['4.2:maternal', 'adj. 母亲般的，母性的'],
  ['5.2:blur', 'v. 变得模糊，难以区分'],
  ['8.2:mate', 'n. 配偶，伴侣'],
])

/**
 * @param {string} text
 * @param {{name: string, trans: string[]}[][]} dictionaries In the order given by readings.
 * @param {'vocabulary' | 'completion'} mode
 */
export function generateQuestions(text, dictionaries, mode = 'vocabulary') {
  /** @type {Map<string, {unit: number, answer: string, meaning: string}>} */
  const sources = new Map()
  const vocabulary = new Set()
  const sentences = new Set()
  const questions = []
  const errors = []
  for (const [index, reading] of readings.entries()) {
    const unit = Number(reading.split('.')[0])
    for (const word of dictionaries[index]) {
      const answer = word.name.trim().toLowerCase()
      const key = `${reading}:${answer}`
      if (sources.has(key)) errors.push(`Duplicate in dictionary: ${key}`)
      const gloss = mode === 'completion' ? completionMeanings.get(key) : undefined
      const meaning = gloss ?? contextMeanings.get(key) ?? word.trans.join('；')
      if (!/\p{Script=Han}/u.test(meaning)) errors.push(`Missing Chinese meaning: ${key}`)
      sources.set(key, { unit, answer, meaning })
      vocabulary.add(answer)
    }
  }

  let reading = ''
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue
    if (line.startsWith('# ')) {
      reading = line.slice(2).trim()
      continue
    }
    const [context, choices, ...extra] = line.split(' | ')
    const match = /^([^[_\]]+)\[([a-z-]+)\]([^[_\]]+)$/.exec(context)
    if (!match) {
      errors.push(`Line ${index + 1}: invalid context`)
      continue
    }
    const [, before, answer, after] = match
    const key = `${reading}:${answer}`
    const word = sources.get(key)
    const sentence = `${before}____${after}`
    const distractors = choices ? choices.toLowerCase().trim().split(/\s+/) : []
    const location = `Line ${index + 1} (${key})`
    if (!word) {
      errors.push(`${location}: unknown or duplicate answer`)
      continue
    }
    if (mode === 'completion' && new RegExp(`\\b${answer}\\b`, 'i').test(word.meaning)) {
      errors.push(`${location}: answer visible in hint`)
    }
    if (sentences.has(sentence)) errors.push(`${location}: duplicate sentence`)
    const count = mode === 'vocabulary' ? 4 : 0
    if (extra.length || distractors.length !== count || new Set(distractors).size !== count) {
      errors.push(`${location}: expected ${count} distinct alternatives`)
    }
    for (const option of distractors) {
      if (vocabulary.has(option) || !/^[a-z]+(-[a-z]+)*$/.test(option)) errors.push(`${location}: invalid distractor ${option}`)
    }
    for (const option of [answer, ...distractors]) {
      if (new RegExp(`\\b${option}\\b`, 'i').test(sentence)) errors.push(`${location}: ${option} visible in sentence`)
    }
    sources.delete(key)
    sentences.add(sentence)
    questions.push({ ...word, id: key, sentence, distractors })
  }
  if (sources.size) errors.push(`Missing ${sources.size} contexts: ${Array.from(sources.keys()).join(', ')}`)
  if (errors.length) throw new Error(errors.join('\n'))
  return questions
}

/** @template T @param {T[]} items */
export function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** @param {{ answer: string, distractors: string[] }} question */
export function drawOptions(question) {
  return shuffle([question.answer, ...shuffle(question.distractors).slice(0, 3)])
}

/** @template T @param {T[]} questions */
export function splitGroups(questions) {
  const count = Math.ceil(questions.length / 10)
  return Array.from({ length: count }, (_, index) =>
    questions.slice(Math.round((index * questions.length) / count), Math.round(((index + 1) * questions.length) / count)),
  )
}

/** @param {ReturnType<typeof generateQuestions>} questions */
export function groupByUnit(questions) {
  return Array.from(new Set(questions.map((item) => item.unit)), (unit) => {
    const words = questions.filter((question) => question.unit === unit)
    return { unit, words, groups: splitGroups(words) }
  })
}
