import { useEffect, useState } from 'react'
import { ZONES } from './data'
import { T } from './i18n'
import Driver from './Driver'
import Admin from './Admin'

export function useStored(key, initial) {
  const [value, set] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage blocked */ }
  }, [key, value])
  return [value, set]
}

export default function App() {
  const [zones, setZones] = useStored('masar-zones', ZONES)
  const [lang, setLang] = useStored('masar-lang', 'en')
  const t = T[lang]
  const admin = location.pathname.startsWith('/admin')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  return (
    <>
      <header className="flex h-16 items-center justify-between bg-navy px-4 text-white lg:px-6">
        <a href="/" className="flex items-center gap-3">
          <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
            <path d="M6 27V9l11 11L28 9v18" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="6" cy="27" r="4" fill="#fff" /><circle cx="28" cy="27" r="4" fill="#D97706" />
          </svg>
          <span className="text-xl font-extrabold">{lang === 'ar' ? 'مسار' : 'Masar'}</span>
        </a>
        <button className="min-h-[44px] rounded-lg border border-white/30 px-4 font-semibold" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t.other}</button>
      </header>
      {admin ? <Admin {...{ zones, setZones, t, lang }} /> : <Driver {...{ zones, t, lang }} />}
    </>
  )
}