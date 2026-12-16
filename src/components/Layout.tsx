import ProjectFooter from './ProjectFooter'
import StudyBackdrop from './StudyBackdrop'
import './study.css'
import type React from 'react'

export default function Layout({ children, study = false }: { children: React.ReactNode; study?: boolean }) {
  return (
    <div className={`flex min-h-screen w-full flex-col pb-4 ${study ? 'study' : ''}`}>
      {study && <StudyBackdrop />}
      <main className="flex w-full flex-1 flex-col items-center">{children}</main>
      <ProjectFooter />
    </div>
  )
}
