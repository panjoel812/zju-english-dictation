import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const seen = new Set()
for (const [units, count] of [
  ['u1-4', 245],
  ['u5-8', 295],
]) {
  const file = new URL(`../public/dicts/zju-english-book1-${units}.json`, import.meta.url)
  const entries = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(entries.length, count, `Unexpected Book 1 ${units} count`)
  for (const { name, trans, usphone, ukphone } of entries) {
    assert.match(name, /^[A-Za-z]+(?:[- ][A-Za-z]+)*$/)
    assert.ok(!seen.has(name.toLowerCase()), `Repeated Book 1 entry: ${name}`)
    seen.add(name.toLowerCase())
    assert.ok(Array.isArray(trans) && trans.length > 0, `${name} is missing translations`)
    assert.ok(
      trans.every((text) => /\p{Script=Han}/u.test(text)),
      `${name} has no Chinese meaning`,
    )
    for (const ipa of [usphone, ukphone]) {
      assert.ok(ipa?.trim() && !['null', 'undefined'].includes(ipa.trim()), `${name} is missing a pronunciation`)
    }
  }
}

console.log(`Book 1: ${seen.size} unique entries with Chinese meanings and pronunciations.`)
