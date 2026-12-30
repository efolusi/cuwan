'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'

/** The link Meridian's SiteHeader draws its brand, navigation and Download with: Next's Link, without prefetch, as every link of the site. */
export function SiteLink(props: Omit<ComponentProps<typeof Link>, 'prefetch'>) {
  return <Link {...props} prefetch={false} />
}
