import { Dialog, Transition } from '@headlessui/react'
import classNames from 'classnames'
import { Fragment } from 'react'

export type Placement = 'left' | 'top' | 'right' | 'bottom'

interface DrawerProps {
  open?: boolean
  placement?: Placement
  onClose?: () => void
  children?: React.ReactNode
  classNames?: string
}

const transitionDirectionMap = {
  left: '-translate-x-full',
  right: 'translate-x-full',
  top: '-translate-y-full',
  bottom: 'translate-y-full',
}
export default function Drawer(props: DrawerProps) {
  const { open = false, placement = 'left', onClose, children } = props

  function onCloseDrawer() {
    onClose?.()
  }
  const transitionDirection = transitionDirectionMap[placement]

  return (
    <Transition show={open} appear as={Fragment}>
      <Dialog as="div" className="study-overlay fixed inset-0 z-50" onClose={onCloseDrawer}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm dark:bg-slate-950/40" aria-hidden="true" />
        </Transition.Child>

        <div className="fixed inset-0 h-full w-full">
          <Transition.Child
            as={Fragment}
            enter="transition ease-out duration-300 transform"
            enterFrom={transitionDirection}
            enterTo=""
            leave="transition ease-in duration-300 transform"
            leaveFrom=""
            leaveTo={transitionDirection}
          >
            <Dialog.Panel
              className={classNames(
                `${placement}-0`,
                props.classNames || '',
                'absolute flex h-full w-full max-w-[35rem] flex-col p-2 transition-transform sm:p-4',
              )}
            >
              {children}
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  )
}
