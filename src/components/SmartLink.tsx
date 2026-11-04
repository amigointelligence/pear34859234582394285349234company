import { Link } from '@tanstack/react-router'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { isExternal } from '@/data/site'

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; children: ReactNode }

/** Internal hrefs use client-side routing; Payhip and mailto links open normally. */
export function SmartLink({ href, children, ...rest }: Props) {
  if (isExternal(href)) {
    const web = href.startsWith('http')
    return (
      <a href={href} {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  }
  const [path, hash] = href.split('#')
  return (
    <Link to={path || '/'} hash={hash} {...rest}>
      {children}
    </Link>
  )
}
