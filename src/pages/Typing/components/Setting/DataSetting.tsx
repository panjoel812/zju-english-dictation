import styles from './index.module.css'
import { GlassButton } from '@/components/liquid-glass'
import { GlassSlideToConfirm } from '@/components/liquid-glass/glass-slide-to-confirm'
import { importDatabase } from '@/utils/db/data-export'
import { useRef, useState } from 'react'

export default function DataSetting() {
  const picker = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [progress, setProgress] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const restore = async () => {
    if (!file || progress !== null) return
    setMessage('')
    setProgress(0)
    try {
      await importDatabase(file, ({ completedRows, totalRows }) => {
        if (totalRows) setProgress(Math.min(99, Math.floor((completedRows / totalRows) * 100)))
        return true
      })
      setMessage('数据已导入。')
      setFile(undefined)
    } catch (error) {
      setMessage('导入失败，请检查备份文件后重试。')
      throw error
    } finally {
      setProgress(null)
    }
  }
  return (
    <div className={styles.settingsContent}>
      <section className="border-b border-gray-100 py-5 dark:border-gray-700">
        <h3 className={styles.rowLabel}>备份练习数据</h3>
        <p className="study-quiet mt-2 text-sm leading-6">练习记录、章节记录和错题保存在当前浏览器。点击顶部的下载图标即可导出完整备份。</p>
      </section>
      <section className="py-5">
        <h3 className={styles.rowLabel}>导入备份</h3>
        <p className="study-quiet mt-2 text-sm leading-6">选择此前导出的 .gz 文件。确认导入会覆盖当前练习记录，请先备份。</p>
        <input
          ref={picker}
          hidden
          type="file"
          accept=".gz,application/gzip"
          onChange={(event) => {
            const next = event.currentTarget.files?.[0]
            if (next) {
              setFile(next)
              setMessage('')
            }
            event.currentTarget.value = ''
          }}
        />
        <div className="mt-3 flex items-center gap-3">
          <GlassButton
            material="tinted"
            className="bg-[#1550c7] text-white"
            disabled={progress !== null}
            onClick={() => picker.current?.click()}
          >
            {file ? '重新选择' : '选择备份文件'}
          </GlassButton>
          {file && (
            <span className="min-w-0 truncate text-sm" title={file.name}>
              {file.name}
            </span>
          )}
        </div>
        {file && (
          <div className="mt-4 max-w-sm">
            <GlassSlideToConfirm
              key={file.name + file.lastModified}
              onConfirm={restore}
              pendingLabel="导入中…"
              successLabel="已导入"
              errorLabel="滑动重试"
              fillClassName="bg-[#1550c7] text-white"
              size="sm"
            >
              滑动确认导入
            </GlassSlideToConfirm>
          </div>
        )}
        {progress !== null && <progress aria-label="导入进度" className="mt-4 h-2 w-full accent-blue-600" value={progress} max={100} />}
        <p role="status" className="study-quiet mt-3 text-sm">
          {message}
        </p>
      </section>
    </div>
  )
}
