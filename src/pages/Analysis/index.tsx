import HeatmapCharts from './components/HeatmapCharts'
import KeyboardWithBarCharts from './components/KeyboardWithBarCharts'
import LineCharts from './components/LineCharts'
import { useWordStats } from './hooks/useWordStats'
import Header from '@/components/Header'
import Layout from '@/components/Layout'
import ThemeToggle from '@/components/ThemeToggle'
import { GlassButton, GlassCard, GlassCounter, GlassTabs } from '@/components/liquid-glass'
import { isOpenDarkModeAtom } from '@/store'
import dayjs from 'dayjs'
import { useSetAtom } from 'jotai'
import { useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import { useNavigate } from 'react-router-dom'

const periods = ['今天', '本周', '本月', '今年'] as const

function PracticeTotal({ records }: { records: { date: string; count: number }[] }) {
  const [period, setPeriod] = useState<(typeof periods)[number]>('本周')
  const today = dayjs()
  const start = {
    今天: today,
    本周: today.subtract((today.day() + 6) % 7, 'day'),
    本月: today.startOf('month'),
    今年: today.startOf('year'),
  }[period].format('YYYY-MM-DD')
  const total = records.reduce((sum, row) => (row.date >= start ? sum + row.count : sum), 0)

  return (
    <section className="study-total flex flex-col items-center gap-8 py-12 text-center sm:py-16" aria-label="练习次数">
      <div aria-live="polite" aria-atomic="true">
        <p className="text-[clamp(42px,11vw,64px)] font-semibold tabular-nums leading-none tracking-tight">
          <GlassCounter value={total} locales="zh-CN" />
          <span className="ml-2 text-2xl font-medium text-neutral-500 dark:text-neutral-400">次</span>
        </p>
        <p className="study-quiet mt-2 text-base">{period}练习次数</p>
      </div>
      <GlassTabs
        aria-label="统计时段"
        size="lg"
        value={period}
        onValueChange={setPeriod}
        className="study-tabs max-w-full"
        options={periods.map((value) => ({ value, label: value }))}
      />
    </section>
  )
}

export default function Analysis() {
  const navigate = useNavigate()
  const setDark = useSetAtom(isOpenDarkModeAtom)
  useHotkeys('ctrl+d', () => setDark((old) => !old), { preventDefault: true })
  useHotkeys('esc', () => navigate('/'), { preventDefault: true })
  const [now] = useState(() => dayjs())
  const { isEmpty, exerciseRecord, wordRecord, wpmRecord, accuracyRecord, wrongTimeRecord } = useWordStats(
    now.subtract(1, 'year').startOf('day').unix(),
    now.unix() + 1,
  )
  return (
    <Layout study>
      <Header
        actions={
          <GlassButton type="button" material="tinted" className="study-button study-primary" onClick={() => navigate('/')}>
            返回练习
          </GlassButton>
        }
      >
        <h2 className="mr-auto whitespace-nowrap text-lg font-semibold max-[359px]:sr-only sm:px-3 sm:text-xl">练习统计</h2>
        <ThemeToggle />
      </Header>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-3 pb-8 sm:px-8">
        <PracticeTotal records={exerciseRecord} />
        {isEmpty ? (
          <p className="study-quiet text-center text-sm">暂无练习数据</p>
        ) : (
          exerciseRecord.length > 0 && (
            <div className="grid min-w-0 gap-6 md:grid-cols-2">
              <GlassCard live className="study-card min-w-0 p-5 sm:p-8 md:col-span-2">
                <HeatmapCharts title="过去一年练习次数" data={exerciseRecord} />
              </GlassCard>
              <GlassCard live className="study-card min-w-0 p-5 sm:p-8 md:col-span-2">
                <HeatmapCharts title="过去一年每日练习词数" data={wordRecord} unit="词" />
              </GlassCard>
              <GlassCard live className="study-card h-80 min-w-0 p-5">
                <LineCharts title="过去一年输入速度" name="WPM" data={wpmRecord} />
              </GlassCard>
              <GlassCard live className="study-card h-80 min-w-0 p-5">
                <LineCharts title="过去一年正确率" name="正确率(%)" data={accuracyRecord} suffix="%" />
              </GlassCard>
              {wrongTimeRecord.length > 0 && (
                <GlassCard live className="study-card h-80 min-w-0 p-5 md:col-span-2">
                  <KeyboardWithBarCharts title="按键错误次数排行" name="错误次数" data={wrongTimeRecord} />
                </GlassCard>
              )}
            </div>
          )
        )}
      </div>
    </Layout>
  )
}
