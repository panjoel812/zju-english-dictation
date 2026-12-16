import { toast } from '@/components/liquid-glass/glass-toast'
import { exportDatabase } from '@/utils/db/data-export'
import { useCallback, useRef, useState } from 'react'

export default function useDataExport() {
  const busy = useRef(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)

  const onClickExport = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setIsExporting(true)
    setExportProgress(0)
    try {
      await exportDatabase(({ totalRows, completedRows }) => {
        if (totalRows) setExportProgress(Math.min(99, Math.floor((completedRows / totalRows) * 100)))
        return true
      })
      setExportProgress(100)
      toast.success('备份已生成', { description: '可在「设置 → 数据管理」中导入。' })
    } catch {
      toast.error('导出失败，请重试。')
    } finally {
      busy.current = false
      setIsExporting(false)
    }
  }, [])

  return { isExporting, exportProgress, onClickExport }
}
