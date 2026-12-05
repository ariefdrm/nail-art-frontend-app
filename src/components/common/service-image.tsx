import { useState } from 'react'

import { isHttpUrl } from '@/lib/links'
import { cn } from '@/lib/utils'

import { CategoryArt, getCategoryArtKey } from './category-art'

import type { Service } from '@/lib/api/types'

type ServiceImageProps = {
  service: Pick<Service, 'name' | 'image_url' | 'category'>
  className?: string
}

/**
 * Fixed 4:5 frame. The studio's photo wins; without one, an illustration for the service's
 * category stands in, and a category without art falls back to the service's initial. A link that
 * does not load as a picture counts as having none.
 */
export function ServiceImage({ service, className }: ServiceImageProps) {
  const artKey = getCategoryArtKey(service.category)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  return (
    <div
      className={cn(
        'media relative aspect-[4/5] overflow-hidden rounded-md border border-border bg-muted',
        className,
      )}
    >
      {isHttpUrl(service.image_url) && service.image_url !== failedUrl ? (
        <img
          src={service.image_url}
          alt={service.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedUrl(service.image_url ?? null)}
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : artKey ? (
        <CategoryArt artKey={artKey} />
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center text-7xl font-semibold tracking-tight text-muted-foreground/40 select-none"
        >
          {service.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  )
}
