import { Link } from '@tanstack/react-router'

import { Wordmark } from '@/components/common/wordmark'

import { CONTAINER, NAV_ITEMS } from './customer-nav'

const LINK =
  'inline-flex min-h-11 items-center rounded-md text-sm text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

export function CustomerFooter() {
  return (
    <footer className="border-t border-border">
      <div className={`${CONTAINER} grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:gap-12`}>
        <div className="space-y-3">
          <Wordmark />
          <p className="max-w-xs text-sm text-muted-foreground">
            Studio nail art di Kota Jambi. Pesan jam Anda dari mana saja, tanpa akun. higienis &amp;
            terpercaya di Kota Jambi dengan sistem reservasi mandiri anti-bentrok.
          </p>
        </div>

        <nav aria-label="Tautan footer">
          <h2 className="text-xs font-semibold tracking-wider text-primary uppercase">Jelajahi</h2>
          <ul className="mt-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={LINK}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/pesan" className={LINK}>
                Pesan sekarang
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className={`${CONTAINER} py-6 text-xs text-muted-foreground`}>
          © {new Date().getFullYear()} The Nail Palace · Capstone Asah Project A26-CS032
        </div>
      </div>
    </footer>
  )
}
