import { version } from '../../package.json'

export const currentReleaseVersion = version
const lastSeenReleaseKey = 'lastSeenRelease'
let seenInThisPage = false

export function hasSeenCurrentRelease() {
  if (seenInThisPage) return true
  for (const storage of ['localStorage', 'sessionStorage'] as const) {
    try {
      if (JSON.parse(window[storage].getItem(lastSeenReleaseKey) ?? 'null') === currentReleaseVersion) return true
    } catch {
      // Storage can be disabled, full, or contain an older malformed value.
    }
  }
  return false
}

export function acknowledgeCurrentRelease() {
  seenInThisPage = true
  for (const storage of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[storage].setItem(lastSeenReleaseKey, JSON.stringify(currentReleaseVersion))
    } catch {
      // Keep the dialog dismissed for this page even when persistence is unavailable.
    }
  }
}

export const currentReleaseNotes = [
  {
    title: '大学英语Ⅲ · 小测专题',
    description: '点首页蓝色的「小测」，选择 Unit 1–8 中的任一单元。语境选词和补全句子各 580 题，每组最多 10 题。',
  },
  { title: 'Vocabulary · 语境选词', description: '根据句意四选一。电脑上可以用 ↑ ↓ 选择，按 Enter 提交，再按一次进入下一题。' },
  { title: 'Sentence Completion · 补全句子', description: '根据首字母和中文提示写出完整单词。也可以选择单元范围，随机练习还没做过的题。' },
  {
    title: '接着练，或重新测试',
    description: '两种题型分别保存进度。做完一组可以回看错题，点「重新测试」再练一次。整轮答完后才会更新成绩。',
  },
  { title: '从指定单词开始', description: '打开单词列表，搜索单词或中文释义，点词条就能从这里开始。遇到生词也可以先跳过。' },
  {
    title: '灰色与云霞背景',
    description: '在「显示设置」里选择背景，浅色和深色模式都能使用。弹窗保留磨砂效果，背后的统计数字不再干扰阅读。',
  },
]
