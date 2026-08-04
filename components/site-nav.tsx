import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { pathIsEnglish } from '../lib/site-locale-path'

export default function SiteNav() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const closeMenu = () => setOpen(false)

  const isEn = pathIsEnglish(router.asPath)

  const localeToggle = (
    <div
      className="flex shrink-0 items-center rounded-full border border-stone-300/90 bg-stone-50/90 p-0.5"
      role="group"
      aria-label={isEn ? 'Site language' : 'Idioma del sitio'}
    >
      <Link
        href="/"
        className={`rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition sm:px-3.5 ${
          !isEn ? 'bg-slate-900 text-white shadow-sm' : 'text-stone-600 hover:text-slate-900'
        }`}
        aria-current={!isEn ? 'true' : undefined}
      >
        ES
      </Link>
      <Link
        href="/en/"
        className={`rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition sm:px-3.5 ${
          isEn ? 'bg-slate-900 text-white shadow-sm' : 'text-stone-600 hover:text-slate-900'
        }`}
        aria-current={isEn ? 'true' : undefined}
      >
        EN
      </Link>
    </div>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-screen-lg items-center justify-between gap-3 px-4 py-4">
        <Link
          href={isEn ? '/en/' : '/'}
          className="min-w-0 shrink text-base font-semibold uppercase tracking-[0.24em] text-slate-900 transition hover:text-emerald-800"
        >
          Rincones Mexicanos
        </Link>

        <div className="flex items-center gap-3 md:gap-5">
          <nav
            className="hidden items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-600 lg:gap-6 md:flex"
            aria-label={isEn ? 'Main' : 'Principal'}
          >
            {isEn ? (
              <>
                <Link href="/en/" className="transition hover:text-slate-900">
                  Guides
                </Link>
                <Link href="/en/cdmx-nomad/" className="transition hover:text-slate-900">
                  CDMX
                </Link>
                <Link href="/en/roma-norte/" className="transition hover:text-slate-900">
                  Roma Norte
                </Link>
                <Link href="/en/roma-sur/" className="transition hover:text-slate-900">
                  Roma Sur
                </Link>
                <Link href="/news" className="transition hover:text-slate-900">
                  News
                </Link>
                <Link href="/es/cenotes" className="transition hover:text-slate-900">
                  Cenotes (ES)
                </Link>
              </>
            ) : (
              <>
                <Link href="/es/cenotes" className="transition hover:text-slate-900">
                  Cenotes
                </Link>
                <Link
                  href="/es/cenotes/canon-sumidero-chiapas"
                  className="transition hover:text-slate-900"
                >
                  Chiapas
                </Link>
                <Link href="/en/" className="transition hover:text-slate-900">
                  Guías EN
                </Link>
                <Link href="/news" className="transition hover:text-slate-900">
                  Noticias
                </Link>
              </>
            )}
            <a
              href="https://stayworkcdmx.com"
              target="_blank"
              rel="noopener"
              className="transition hover:text-slate-900"
            >
              StayWork CDMX
            </a>
          </nav>
          {localeToggle}
          <button
            type="button"
            className="rounded-full border border-stone-300 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-700 transition hover:border-stone-400 hover:text-slate-900 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={isEn ? 'Open menu' : 'Abrir menú'}
            aria-expanded={open}
          >
            {isEn ? 'Menu' : 'Menú'}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-stone-200/80 bg-white/95 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-700">
            {isEn ? (
              <>
                <Link href="/en/" onClick={closeMenu} className="transition hover:text-slate-900">
                  Guides
                </Link>
                <Link
                  href="/en/cdmx-nomad/"
                  onClick={closeMenu}
                  className="transition hover:text-slate-900"
                >
                  CDMX
                </Link>
                <Link
                  href="/en/roma-norte/"
                  onClick={closeMenu}
                  className="transition hover:text-slate-900"
                >
                  Roma Norte
                </Link>
                <Link
                  href="/en/roma-sur/"
                  onClick={closeMenu}
                  className="transition hover:text-slate-900"
                >
                  Roma Sur
                </Link>
                <Link href="/es/cenotes" onClick={closeMenu} className="transition hover:text-slate-900">
                  Cenotes (ES)
                </Link>
              </>
            ) : (
              <>
                <Link href="/es/cenotes" onClick={closeMenu} className="transition hover:text-slate-900">
                  Cenotes
                </Link>
                <Link
                  href="/es/cenotes/canon-sumidero-chiapas"
                  onClick={closeMenu}
                  className="transition hover:text-slate-900"
                >
                  Chiapas
                </Link>
                <Link href="/en/" onClick={closeMenu} className="transition hover:text-slate-900">
                  Guías EN
                </Link>
              </>
            )}
            <a
              href="https://stayworkcdmx.com"
              target="_blank"
              rel="noopener"
              onClick={closeMenu}
              className="transition hover:text-slate-900"
            >
              StayWork CDMX
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
