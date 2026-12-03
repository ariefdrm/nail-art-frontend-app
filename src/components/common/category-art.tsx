import { cn } from '@/lib/utils'

type CategoryArtKey = 'manicure' | 'nail-art' | 'extension' | 'perawatan'

/** Category names come from the catalog (free text), so match them loosely. */
const ART_BY_CATEGORY: Record<string, CategoryArtKey> = {
  manicure: 'manicure',
  'gel polish': 'manicure',
  'nail art': 'nail-art',
  extension: 'extension',
  perawatan: 'perawatan',
  pedicure: 'perawatan',
}

/** The art key for a category, or `null` when no illustration exists for it. */
export function getCategoryArtKey(category: string): CategoryArtKey | null {
  const normalized = category.replaceAll('_', ' ').trim().toLowerCase()
  return ART_BY_CATEGORY[normalized] ?? null
}

/** Soft disc behind every scene so the art reads on the muted media frame. */
function Backdrop() {
  return <circle cx="100" cy="104" r="74" className="fill-card" />
}

function Sparkle({ x, y, size }: { x: number; y: number; size: number }) {
  const s = size
  const d = [
    `M${x} ${y - s}`,
    `L${x + s * 0.25} ${y - s * 0.25}`,
    `L${x + s} ${y}`,
    `L${x + s * 0.25} ${y + s * 0.25}`,
    `L${x} ${y + s}`,
    `L${x - s * 0.25} ${y + s * 0.25}`,
    `L${x - s} ${y}`,
    `L${x - s * 0.25} ${y - s * 0.25}`,
    'Z',
  ].join(' ')
  return <path d={d} className="fill-gold" />
}

function ManicureScene() {
  return (
    <>
      <Backdrop />
      <rect x="88" y="46" width="24" height="40" rx="6" className="fill-foreground" />
      <path
        d="M95 54v24M105 54v24"
        className="stroke-card"
        strokeWidth="1.5"
        strokeOpacity="0.35"
      />
      <rect x="90" y="84" width="20" height="14" className="fill-gold" />
      <rect x="72" y="96" width="56" height="58" rx="14" className="fill-primary" />
      <path d="M82 108v30" className="stroke-card" strokeWidth="3" strokeOpacity="0.45" />
      <rect x="84" y="124" width="32" height="16" rx="3" className="fill-card" />
      <path d="M90 132h20" className="stroke-primary" strokeWidth="2" />
      <Sparkle x={150} y={68} size={11} />
      <Sparkle x={50} y={62} size={7} />
    </>
  )
}

function NailArtScene() {
  return (
    <>
      <Backdrop />
      <path
        d="M64 160V92C64 62 82 44 100 44C118 44 136 62 136 92V160Z"
        className="fill-primary stroke-foreground"
        strokeWidth="1.5"
      />
      <path d="M78 82v32" className="stroke-card" strokeWidth="3" strokeOpacity="0.45" />
      <path d="M100 92l11 14-11 16-11-16Z" className="fill-gold stroke-card" strokeWidth="1.5" />
      <circle cx="84" cy="68" r="3" className="fill-gold" />
      <circle cx="116" cy="68" r="3" className="fill-gold" />
      <circle cx="100" cy="60" r="3" className="fill-gold" />
      <circle cx="118" cy="138" r="3" className="fill-gold" />
      <circle cx="82" cy="140" r="3" className="fill-gold" />
      <line x1="54" y1="160" x2="146" y2="160" className="stroke-foreground" strokeWidth="1.5" />
      <Sparkle x={156} y={60} size={10} />
      <Sparkle x={44} y={96} size={6} />
    </>
  )
}

/** A coffin-shaped tip: flat top, straight sides. */
function coffinPath(cx: number, height: number): string {
  const base = 160
  const top = base - height
  return `M${cx - 13} ${base}V${top + 22}L${cx - 9} ${top}H${cx + 9}L${cx + 13} ${top + 22}V${base}Z`
}

const EXTENSION_NAILS = [
  { cx: 66, height: 92, tone: 'fill-gold' },
  { cx: 100, height: 118, tone: 'fill-primary' },
  { cx: 134, height: 92, tone: 'fill-gold' },
] as const

function ExtensionScene() {
  return (
    <>
      <Backdrop />
      {EXTENSION_NAILS.map((nail) => (
        <g key={nail.cx}>
          <path
            d={coffinPath(nail.cx, nail.height)}
            className={cn('stroke-foreground', nail.tone)}
            strokeWidth="1.5"
          />
          <path
            d={`M${nail.cx - 6} ${160 - nail.height + 30}v22`}
            className="stroke-card"
            strokeWidth="2.5"
            strokeOpacity="0.5"
          />
        </g>
      ))}
      <line x1="46" y1="160" x2="154" y2="160" className="stroke-foreground" strokeWidth="1.5" />
      {/* Length marker */}
      <path
        d="M172 42v118M167 42h10M167 160h10"
        className="stroke-muted-foreground"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
    </>
  )
}

function PerawatanScene() {
  return (
    <>
      <Backdrop />
      {/* Lotus: two side petals behind, one tall petal in front */}
      <path
        d="M100 122C78 118 64 102 62 86C80 88 96 102 100 122Z"
        className="fill-accent stroke-gold"
        strokeWidth="1.5"
      />
      <path
        d="M100 122C122 118 136 102 138 86C120 88 104 102 100 122Z"
        className="fill-accent stroke-gold"
        strokeWidth="1.5"
      />
      <path
        d="M100 66C87 84 87 106 100 122C113 106 113 84 100 66Z"
        className="fill-gold stroke-gold"
        strokeWidth="1.5"
      />
      {/* Bowl */}
      <path
        d="M50 120H150C150 154 128 170 100 170C72 170 50 154 50 120Z"
        className="fill-primary"
      />
      <ellipse cx="100" cy="120" rx="50" ry="7" className="fill-gold" fillOpacity="0.6" />
      {/* Droplets */}
      <path d="M154 66c0 0-7 9-7 14a7 7 0 0 0 14 0c0-5-7-14-7-14Z" className="fill-primary" />
      <path d="M48 84c0 0-5 7-5 11a5 5 0 0 0 10 0c0-4-5-11-5-11Z" className="fill-primary" />
    </>
  )
}

const SCENES: Record<CategoryArtKey, () => React.ReactNode> = {
  manicure: ManicureScene,
  'nail-art': NailArtScene,
  extension: ExtensionScene,
  perawatan: PerawatanScene,
}

type CategoryArtProps = { artKey: CategoryArtKey; className?: string }

/** Decorative line-and-fill art for a service category. Token classes only, so a restyle in styles.css restyles it. */
export function CategoryArt({ artKey, className }: CategoryArtProps) {
  const Scene = SCENES[artKey]
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      className={cn('absolute inset-0 size-full', className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Scene />
    </svg>
  )
}
