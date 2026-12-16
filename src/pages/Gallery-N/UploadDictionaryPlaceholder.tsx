import InfoPanel from '@/components/InfoPanel'
import { useState } from 'react'
import IconUpload from '~icons/tabler/upload'

export default function UploadDictionaryPlaceholder() {
  const [showPanel, setShowPanel] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label="上传词库"
        data-coming-soon="true"
        title="敬请期待"
        onClick={() => setShowPanel(true)}
        className="study-quiet inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-2 text-base font-medium hover:bg-white/50 dark:hover:bg-white/10"
      >
        <IconUpload className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">上传词库</span>
      </button>
      <InfoPanel
        openState={showPanel}
        title="上传词库"
        icon={IconUpload}
        iconClassName="bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300"
        buttonClassName="bg-gray-500 text-white hover:bg-gray-600"
        onClose={() => setShowPanel(false)}
      >
        <p className="text-sm text-gray-600 dark:text-gray-300">敬请期待：自定义词库上传功能正在准备中。</p>
      </InfoPanel>
    </>
  )
}
