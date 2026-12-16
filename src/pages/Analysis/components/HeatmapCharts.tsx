import { isOpenDarkModeAtom } from '@/store'
import { useAtom } from 'jotai'
import type { FC } from 'react'
import React, { useLayoutEffect, useRef } from 'react'
import type { Activity } from 'react-activity-calendar'
import ActivityCalendar from 'react-activity-calendar'
import { Tooltip as ReactTooltip } from 'react-tooltip'
import 'react-tooltip/dist/react-tooltip.css'

interface HeatmapChartsProps {
  title: string
  data: Activity[]
  unit?: '次' | '词'
}

const HeatmapCharts: FC<HeatmapChartsProps> = ({ data, title, unit = '次' }) => {
  const [isOpenDarkMode] = useAtom(isOpenDarkModeAtom)
  const viewport = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = viewport.current?.querySelector<HTMLElement>('.react-activity-calendar__scroll-container')
    if (!el) return
    el.tabIndex = 0
    el.setAttribute('role', 'region')
    el.setAttribute('aria-label', title)
    const resize = new ResizeObserver(() => {
      el.scrollLeft = el.scrollWidth
    })
    resize.observe(el)
    return () => resize.disconnect()
  }, [title])

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="text-center text-xl font-bold text-gray-600	dark:text-white">{title}</div>
      <div ref={viewport} className="study-calendar w-full">
        <ActivityCalendar
          fontSize={14}
          blockSize={14}
          blockRadius={4}
          style={{
            marginInline: 'auto',
            paddingTop: '24px',
            color: isOpenDarkMode ? '#fff' : '#000',
          }}
          colorScheme={isOpenDarkMode ? 'dark' : 'light'}
          data={data}
          theme={{
            light: ['#f0f0f0', '#6366f1'],
            dark: ['hsl(0, 0%, 22%)', '#818cf8'],
          }}
          renderBlock={(block, activity) =>
            React.cloneElement(block, {
              'data-tooltip-id': 'activity-' + unit,
              'data-tooltip-content': activity.date + ' 练习 ' + activity.count + ' ' + unit,
            })
          }
          showWeekdayLabels={true}
          labels={{
            months: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
            weekdays: ['日', '一', '二', '三', '四', '五', '六'],
            totalCount: '过去一年总计 {{count}} ' + unit,
            legend: {
              less: '少',
              more: '多',
            },
          }}
        />
      </div>
      <ReactTooltip id={'activity-' + unit} />
    </div>
  )
}

export default HeatmapCharts
