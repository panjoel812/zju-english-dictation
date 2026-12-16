import { restorePartsOfSpeech } from './restore-zju-pos.mjs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

test('restores the explicit source POS only for the matching headword and complete meaning', () => {
  const words = [{ name: 'cord', trans: ['电线', '词条补充：example'], ukphone: 'unchanged' }]
  const sources = [{ name: 'cord', trans: ['n. 绳子；电线；灯芯绒', 'vt. 用线连接'] }]
  assert.deepEqual(restorePartsOfSpeech(words, sources), [{ name: 'cord', trans: ['n. 电线', '词条补充：example'], ukphone: 'unchanged' }])
  assert.equal(words[0].trans[0], '电线', 'Do not mutate the input')
})

test('matches each synonym to the same POS while preserving punctuation and meaning order', () => {
  const words = [{ name: 'assemble', trans: ['组装，装配'] }]
  assert.deepEqual(restorePartsOfSpeech(words, [{ name: 'assemble', trans: ['v. （使）集合；装配，组装'] }]), [
    { name: 'assemble', trans: ['v. 组装，装配'] },
  ])
})

test('leaves ambiguous, partial, unlabelled and different-headword matches unchanged', () => {
  const cases = [
    [{ name: 'cry', trans: ['恸哭'] }],
    [{ name: 'cry', trans: ['n. 恸哭', 'v. 恸哭'] }],
    [
      { name: 'cry', trans: ['n. 恸哭'] },
      { name: 'cry', trans: ['v. 恸哭'] },
    ],
    [{ name: 'other', trans: ['n. 恸哭'] }],
  ]
  const word = [{ name: 'cry', trans: ['恸哭'] }]
  for (const source of cases) assert.deepEqual(restorePartsOfSpeech(word, source), word)
  const partial = [{ name: 'spectrum', trans: ['范围，幅度'] }]
  assert.deepEqual(restorePartsOfSpeech(partial, [{ name: 'spectrum', trans: ['n. 光谱；范围'] }]), partial)
  const mixed = [{ name: 'echo', trans: ['回声；回响'] }]
  assert.deepEqual(restorePartsOfSpeech(mixed, [{ name: 'echo', trans: ['n. 回声', 'vi. 回响'] }]), mixed)
})

test('does not add translations or duplicate prefixes on repeated restoration', () => {
  const words = [
    { name: 'cord', trans: [] },
    { name: 'cord', trans: ['n. 电线'] },
  ]
  const source = [{ name: 'cord', trans: ['n. 电线'] }]
  assert.deepEqual(restorePartsOfSpeech(words, source), words)
  const once = restorePartsOfSpeech([{ name: 'cord', trans: ['电线'] }], source)
  assert.deepEqual(restorePartsOfSpeech(once, source), once)
})

test('preserves the reviewed dictionaries with POS prefixes stripped', () => {
  const root = new URL('../public/dicts/', import.meta.url)
  const prefix = /^(?:(?:n|v|vt|vi|adj|adv|prep|pron|conj|interj|aux|num)\.(?:\/(?:adj|adv)\.)*|number|suffix) /u
  // Digests preserve file names, order and all fields apart from POS prefixes.
  const families = [
    ['zju-english-engineering-', 24, 745, 882, 745, 860, '020f4cd905e85f8ee98462186bff415db0b7fa2388828f2d34235d6991c3b3ff'],
    // These baselines include the reviewed spelling corrections.
    ['zju-english-3-', 16, 580, 580, 580, 580, '7efde9ee7e101dc3ed225dcaa21ca0085cc12000e2443196764e833808b12aa5'],
    ['zju-english-4-', 8, 720, 716, 716, 716, '39c45f05a3bbaf18849307f3369cc4828e8c09962a1c69d4d8d0e0cb9af7e33d'],
    ['zju-english-book1-u1-4', 1, 245, 309, 93, 123, '46a32a8dfe9c9c076c010cf12b1197d20c7f960852350ade0c8678e40abe5cf8'],
    ['zju-english-book1-u5-8', 1, 295, 353, 295, 353, '97065ff200aecea0d8ee2750cf37cd3b4319f7957372c155fd82ff924b989748'],
  ]
  for (const [family, fileCount, wordCount, translationCount, taggedWords, taggedMeanings, digest] of families) {
    const files = readdirSync(root)
      .filter((file) => file.startsWith(family) && file.endsWith('.json'))
      .sort((a, b) => a.localeCompare(b))
    const dictionaries = files.map((file) => [file, JSON.parse(readFileSync(new URL(file, root), 'utf8'))])
    const words = dictionaries.flatMap(([, entries]) => entries)
    assert.equal(files.length, fileCount, family)
    assert.equal(words.length, wordCount, family)
    assert.equal(words.flatMap((word) => word.trans).length, translationCount, family)
    assert.equal(words.filter((word) => word.trans.some((text) => prefix.test(text))).length, taggedWords, family)
    assert.equal(words.flatMap((word) => word.trans).filter((text) => prefix.test(text)).length, taggedMeanings, family)
    const withoutPOS = dictionaries.map(([file, entries]) => [
      file,
      entries.map((word) => ({ ...word, trans: word.trans.map((text) => text.replace(prefix, '')) })),
    ])
    assert.equal(createHash('sha256').update(JSON.stringify(withoutPOS)).digest('hex'), digest, family)
  }
})

test('every English course meaning has a POS label, with source annotations excluded', () => {
  const root = new URL('../public/dicts/', import.meta.url)
  const prefix = /^(?:(?:n|v|vt|vi|a|ad|adj|adv|prep|pron|conj|interj|aux|num|art|abbr)\.|number\b|suffix\b)/
  const suffix = /\(((?:n|v|vt|vi|adj|adv|prep|pron|conj)\.?[&/]?)+\.?\)$/
  for (const file of readdirSync(root).filter((file) => file.startsWith('zju-english-') && file.endsWith('.json'))) {
    for (const word of JSON.parse(readFileSync(new URL(file, root), 'utf8'))) {
      for (const meaning of word.trans) {
        if (/^(词条补充：|原文拼写：|时态:|名\s*词:|形容词:)/.test(meaning)) continue
        assert.ok(prefix.test(meaning) || suffix.test(meaning), `${file}: ${word.name}: ${meaning}`)
      }
    }
  }
})
