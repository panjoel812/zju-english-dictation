import { drawOptions, filename, generateQuestions, groupByUnit, readings, shuffle } from '../src/pages/Quiz/context.mjs'
import { readFile } from 'node:fs/promises'

const dictionaries = await Promise.all(
  readings.map(async (reading) => JSON.parse(await readFile(new URL(`../public/dicts/${filename(reading)}`, import.meta.url), 'utf8'))),
)
const text = await readFile(new URL('../src/pages/Quiz/contexts.txt', import.meta.url), 'utf8')
const questions = generateQuestions(text, dictionaries)
const units = groupByUnit(questions)

if (process.argv.includes('--check')) {
  const completion = await readFile(new URL('../src/pages/Quiz/completion.txt', import.meta.url), 'utf8')
  const sentences = generateQuestions(completion, dictionaries, 'completion')
  const all = [...questions, ...sentences]
  if (new Set(all.map(({ sentence }) => sentence)).size !== all.length) throw new Error('Duplicate prompt across quiz modes')
  console.log(`${sentences.length} sentence completion questions, ${all.length} unique prompts`)
  for (const { unit, groups } of units) console.log(`Unit ${unit}: ${groups.flat().length} questions in ${groups.length} groups`)
  console.log(`${questions.length} contexts, ${new Set(questions.map((question) => question.answer)).size} distinct words`)
} else {
  const quiz = units.map(({ unit, groups }) => ({
    unit,
    groups: groups.map((group) =>
      shuffle(group).map((question) => {
        const { id, sentence, answer, meaning } = question
        return { id, sentence, options: drawOptions(question), answer, meaning }
      }),
    ),
  }))
  console.log(JSON.stringify(quiz, null, 2))
}
