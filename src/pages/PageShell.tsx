import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type PageShellProps = {
  kicker: string
  title: string
  lead?: string
  children: ReactNode
}

/** Quiet subpage chrome: minimal motion, content first (Linear/docs-like restraint). */
export function PageShell({ kicker, title, lead, children }: PageShellProps) {
  return (
    <div className="bg-paper text-ink">
      <header className="border-b border-mist/50 bg-paper-deep/70 pt-28 pb-12">
        <div className="container-narrow px-5 md:px-8">
          <Link to="/" className="text-sm font-semibold text-forest hover:text-fluoro-deep">
            ← 返回首页
          </Link>
          <p className="mt-6 text-sm font-semibold tracking-[0.16em] text-forest">{kicker}</p>
          <h1 className="font-display mt-3 text-3xl font-bold md:text-5xl">{title}</h1>
          {lead ? <p className="mt-4 max-w-2xl text-base text-steel md:text-lg">{lead}</p> : null}
        </div>
      </header>
      <div className="container-narrow px-5 py-12 md:px-8 md:py-16">{children}</div>
    </div>
  )
}
