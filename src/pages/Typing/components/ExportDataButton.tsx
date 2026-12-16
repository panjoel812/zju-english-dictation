import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import useDataExport from '@/hooks/useDataExport'
import IconDownload from '~icons/tabler/download'
import IconLoader from '~icons/tabler/loader-2'

export default function ExportDataButton() {
  const { isExporting, onClickExport } = useDataExport()
  return (
    <>
      <button
        type="button"
        data-guide="export"
        className="toolbar-button"
        onClick={onClickExport}
        aria-busy={isExporting}
        disabled={isExporting}
        aria-label="导出数据"
        title={isExporting ? '导出中…' : '导出数据'}
      >
        {isExporting ? <IconLoader className="motion-safe:animate-spin" aria-hidden="true" /> : <IconDownload aria-hidden="true" />}
      </button>
      <GlassToaster
        side="bottom"
        align="end"
        aria-label="备份通知"
        className="study-notices"
        title="通知"
        labels={{ less: '收起', clear: '清空' }}
      />
    </>
  )
}
