import type { ReactNode } from 'react'

export function Message({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="py-20 text-center sm:py-28">
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {children && <div className="mt-4 text-muted">{children}</div>}
    </div>
  )
}
