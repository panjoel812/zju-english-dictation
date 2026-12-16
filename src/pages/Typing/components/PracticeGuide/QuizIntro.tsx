import { GlassButton } from '@/components/liquid-glass'
import { QuizLink } from '@/pages/Quiz/QuizRoute'
import { Dialog } from '@headlessui/react'
import type { Ref } from 'react'
import IconListCheck from '~icons/tabler/list-check'
import IconPencil from '~icons/tabler/pencil'
import IconX from '~icons/tabler/x'

export default function QuizIntro({
  titleRef,
  dismiss,
  continueGuide,
}: {
  titleRef: Ref<HTMLHeadingElement>
  dismiss: () => void
  continueGuide?: () => void
}) {
  return (
    <div className="study-guide-body max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[inherit] p-5 sm:p-6">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="study-accent text-sm font-semibold">大学英语Ⅲ · Unit 1–8</p>
        <button
          type="button"
          aria-label="关闭小测介绍"
          onClick={dismiss}
          className="study-quiet -mr-2 -mt-2 grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
        >
          <IconX aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <Dialog.Title ref={titleRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
        来做一组小测吧
      </Dialog.Title>
      <Dialog.Description className="study-quiet mt-2 text-base leading-6">每组最多 10 题，做完可看错题、重测。</Dialog.Description>
      <ul className="my-4 space-y-3 text-[15px] leading-6 max-[359px]:text-sm">
        <li className="flex items-center gap-3">
          <IconListCheck className="study-accent h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="mr-2 font-semibold">语境选词</strong>
            <span className="study-quiet">读句子，四选一</span>
          </span>
        </li>
        <li className="flex items-center gap-3">
          <IconPencil className="study-accent h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="mr-2 font-semibold">补全句子</strong>
            <span className="study-quiet">凭首字母和中文填词</span>
          </span>
        </li>
      </ul>
      <div className="mt-5 flex items-center justify-end gap-2 max-[359px]:[&>*]:px-3">
        <GlassButton
          material="tinted"
          className="bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-white"
          onClick={continueGuide ?? dismiss}
        >
          {continueGuide ? '功能介绍' : '先默写'}
        </GlassButton>
        <QuizLink onEnter={dismiss} />
      </div>
    </div>
  )
}
