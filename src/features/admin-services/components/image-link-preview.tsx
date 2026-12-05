import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import { isHttpUrl } from '@/lib/links'

type ImageLinkPreviewProps = {
  url: string
}

/**
 * Shows what the pasted photo link will look like in the catalog. A link to a web page (a Pinterest
 * pin, an Instagram post) is a valid URL but not a picture, so it cannot be caught by validation:
 * only trying to load it tells. A warning, not an error: saving stays possible.
 */
export function ImageLinkPreview({ url }: ImageLinkPreviewProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const link = url.trim()
  if (!isHttpUrl(link)) return null

  return failedUrl === link ? (
    <p role="status" className="flex gap-2 text-sm font-medium">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      Gambar tidak bisa dimuat. Tempel alamat gambarnya (biasanya berakhiran .jpg, .png, atau
      .webp), bukan alamat halaman seperti pin Pinterest.
    </p>
  ) : (
    <img
      key={link}
      src={link}
      alt="Pratinjau foto layanan"
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(link)}
      className="aspect-[4/5] w-32 rounded-md border border-border bg-muted object-cover"
    />
  )
}
