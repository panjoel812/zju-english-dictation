import { buildDictionaries, parseCsv } from './import-liberal-arts.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const csvPath = new URL('../data/新文科大英全书词表-Unit1-8.csv', import.meta.url)

test('parses the new liberal arts vocabulary into eight complete units', async () => {
  const rows = parseCsv(await readFile(csvPath, 'utf8'))
  const dictionaries = buildDictionaries(rows)
  const expectedLengths = [107, 111, 88, 96, 101, 86, 90, 91]

  assert.equal(rows.length, 770)
  assert.equal(dictionaries.length, 8)
  assert.deepEqual(
    dictionaries.map((dictionary) => dictionary.words.length),
    expectedLengths,
  )
  assert.equal(new Set(dictionaries.flatMap((dictionary) => dictionary.words.map((word) => word.name.toLocaleLowerCase()))).size, 770)
  assert.ok(dictionaries.flat().every((dictionary) => dictionary.words.every((word) => word.name && word.trans.length > 0)))
  assert.equal(dictionaries[0].words.find((word) => word.name === 'behavioral')?.trans[0], 'a. 行为的；行为方式的')
  assert.equal(dictionaries[1].words.find((word) => word.name === 'take (sth.) up')?.trans[0], '开始从事')
})

test('keeps abbreviations as the typing target and moves their full forms to notes', async () => {
  const rows = parseCsv(await readFile(csvPath, 'utf8'))
  const dictionaries = buildDictionaries(rows)
  const unit4 = dictionaries[3].words
  const dna = unit4.find((word) => word.name === 'DNA')
  const lidar = unit4.find((word) => word.name === 'LiDAR')

  assert.deepEqual(dna, {
    name: 'DNA',
    trans: ['n. [U] 脱氧核糖核酸', '词条补充：deoxyribonucleic acid'],
  })
  assert.deepEqual(lidar, {
    name: 'LiDAR',
    trans: ['n. [U] 激光雷达', '词条补充：Light Detection and Ranging'],
  })
})

test('keeps full technical phrases when the parenthetical text is their abbreviation', async () => {
  const rows = parseCsv(await readFile(csvPath, 'utf8'))
  const dictionaries = buildDictionaries(rows)
  const printOnDemand = dictionaries[4].words.find((word) => word.name === 'print-on-demand')
  const nft = dictionaries[6].words.find((word) => word.name === 'Non-Fungible Token')

  assert.deepEqual(printOnDemand, {
    name: 'print-on-demand',
    trans: ['n. 按需印制', '词条补充：POD'],
  })
  assert.deepEqual(nft, {
    name: 'Non-Fungible Token',
    trans: ['n. [C] 非同质化代币（一种基于区块链技术的数字资产权利凭证）', '词条补充：NFT'],
  })
})
