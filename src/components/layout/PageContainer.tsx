import type { ComponentProps } from 'react'

export function PageContainer({ className = '', ...props }: ComponentProps<'main'>) {
  return <main className={`px-page-mobile lg:px-page-desktop ${className}`.trim()} {...props} />
}
