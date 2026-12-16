import { GlassCard } from '@/components/liquid-glass'
import type { PropsWithChildren, ReactNode } from 'react'
import type React from 'react'
import { NavLink } from 'react-router-dom'

const Header: React.FC<PropsWithChildren<{ actions?: ReactNode }>> = ({ children, actions }) => (
  <header className="study-header relative z-30 mx-auto w-full max-w-[1440px] px-3 py-3 sm:px-6 sm:py-5 lg:px-10 lg:py-6">
    <GlassCard live className="study-card study-bar">
      <NavLink className="study-brand" to="/">
        <svg
          aria-hidden="true"
          width="34"
          height="34"
          viewBox="0 0 36 36"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
        >
          <path d="M4 16v4m7-11v18m7-23v28m7-21v14m7-10v6" />
        </svg>
        <h1>ZED</h1>
      </NavLink>
      <nav aria-label="练习导航" className="study-nav">
        {children}
        {actions && <div className="study-actions">{actions}</div>}
      </nav>
    </GlassCard>
  </header>
)

export default Header
