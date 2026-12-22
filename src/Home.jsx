import { useState } from 'react'

const SPOTS = { maadi: [110, 300], zahraa: [245, 335], nasr: [210, 175], newcairo: [375, 250], shorouk: [515, 145], obour: [390, 65] }

export default function Home({ zones, t, lang, onPick }) {
  const [hot, setHot] = useState(null)
  const other = lang === 'ar' ? 'en' : 'ar'
  const watch = id => ({
    onMouseEnter: () => setHot(id), onMouseLeave: () => setHot(null),
    onFocus: () => setHot(id), onBlur: () => setHot(null), onClick: () => onPick(id)
  })

  return (
    <main className="mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[1.25fr_1fr] lg:py-8">
      <section className="lg:sticky lg:top-6 lg:self-start">
        <h1 className="mb-4 text-4xl font-extrabold text-navy lg:text-5xl">{t.pick}</h1>
        <svg viewBox="0 0 600 390" direction="ltr" className="card w-full" role="group" aria-label={t.pick}>
          <path d="M40 0C90 80 20 150 55 220S30 330 60 390" fill="none" stroke="#BFD3E6" strokeWidth="26" />
          <path d="M70 290C170 390 420 350 450 230S390 70 260 80 130 170 80 150" fill="none" stroke="#CBD0D8" strokeWidth="10" />
          <path d="M70 290C170 390 420 350 450 230S390 70 260 80 130 170 80 150" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="10 10" />
          {zones.filter(z => SPOTS[z.id]).map(z => {
            const [x, y] = SPOTS[z.id], on = hot === z.id
            return (
              <g key={z.id} {...watch(z.id)} tabIndex="0" role="button" aria-label={z[lang]} className="cursor-pointer"
                onKeyDown={e => e.key === 'Enter' && onPick(z.id)}>
                <circle cx={x} cy={y} r="40" fill="transparent" />
                {on && <circle cx={x} cy={y} r="24" fill="#D97706" className="pulse" />}
                <circle cx={x} cy={y} r="14" fill={on ? '#D97706' : '#fff'} stroke="#1E3A5F" strokeWidth="6" />
                <text x={x} y={y + 40} textAnchor="middle" fontSize="18" fontWeight="800" fill="#1B2430" stroke="#fff" strokeWidth="5" paintOrder="stroke">{z[lang]}</text>
              </g>
            )
          })}
        </svg>
      </section>

      <ul className="space-y-3">
        {zones.map((z, i) => (
          <li key={z.id}>
            <button {...watch(z.id)} className={`sign ${hot === z.id ? 'sign-hot' : ''}`}>
              <span className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-xl font-extrabold text-navy">{i + 1}</span>
                <span className="flex-1 text-start">
                  <span className="block text-2xl font-extrabold">{z[lang]}</span>
                  <span className="block text-white/70" dir={other === 'ar' ? 'rtl' : 'ltr'} style={{ textAlign: 'inherit' }}>{z[other]}</span>
                </span>
                <span className="text-sm">{z.stops.length} {t.stops}</span>
              </span>
              <span className="mt-3 flex items-center" aria-hidden="true">
                {z.stops.map((s, n) => (
                  <span key={s.id} className={`flex items-center ${n ? 'flex-1' : ''}`}>
                    {n > 0 && <span className="h-1 flex-1 bg-white/50" />}
                    <span className="h-3 w-3 rounded-full border-2 border-white" />
                  </span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}