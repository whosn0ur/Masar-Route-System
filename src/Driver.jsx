import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Navigation, RotateCcw } from 'lucide-react'
import { useStored } from './App'
import { km, optimise } from './route'
import MapView from './MapView'
import Home from './Home'

export default function Driver({ zones, t, lang }) {
  const [zoneId, setZoneId] = useState(null)
  const [loop, setLoop] = useStored('masar-loop', true)
  const [done, setDone] = useStored('masar-done', {})
  const zone = zones.find(z => z.id === zoneId)
  const stops = useMemo(() => !zone ? [] : loop ? optimise(zone.stops) : zone.stops, [zone, loop])

  if (!zone) return <Home zones={zones} t={t} lang={lang} onPick={setZoneId} />

  const next = stops.find(s => !done[s.id])
  const count = stops.filter(s => done[s.id]).length
  let dist = 0

  return (
    <main className="shell">
      <section className="panel">
        <div className="space-y-3 bg-navy p-4 text-white">
          <div className="flex items-center gap-3">
            <button className="btn !px-3 text-navy" aria-label={t.back} onClick={() => setZoneId(null)}><ArrowLeft size={20} className="rtl:rotate-180" /></button>
            <h1 className="text-2xl font-extrabold">{zone[lang]}</h1>
          </div>
          <progress className="h-2 w-full accent-signal" value={count} max={stops.length || 1} />
          <div className="flex items-center justify-between">
            <span className="font-semibold">{count} / {stops.length} {t.done}</span>
            <label className="flex min-h-[44px] items-center gap-2">{t.loop}
              <input type="checkbox" className="h-6 w-6" checked={loop} onChange={e => setLoop(e.target.checked)} />
            </label>
          </div>
        </div>
        <ol className="flex-1 overflow-y-auto">
          {!stops.length && <li className="p-4">{t.empty}</li>}
          {stops.map((s, i) => {
            if (i) dist += km(stops[i - 1], s)
            return (
              <li key={s.id}>
                <label className={`flex items-stretch gap-4 px-4 ${s.id === next?.id ? 'bg-amber-50' : ''}`}>
                  <span className="flex w-9 flex-col items-center">
                    <span className={`w-1.5 flex-1 ${i ? 'bg-navy' : ''}`} />
                    <span className={`grid h-9 w-9 place-items-center rounded-full font-extrabold text-white ${s.id === next?.id ? 'bg-signal' : done[s.id] ? 'bg-slate-400' : 'bg-navy'}`}>{i + 1}</span>
                    <span className={`w-1.5 flex-1 ${i < stops.length - 1 ? 'bg-navy' : ''}`} />
                  </span>
                  <span className="flex-1 py-4">
                    <span className={`block text-lg font-semibold ${done[s.id] ? 'text-slate-500 line-through' : ''}`}>{s[lang]}</span>
                    <span className="text-sm text-slate-600">{Math.round((dist / 18) * 60) + i} {t.eta}</span>
                  </span>
                  <input type="checkbox" aria-label={t.reached} className="h-8 w-8 self-center accent-navy" checked={!!done[s.id]} onChange={e => setDone({ ...done, [s.id]: e.target.checked })} />
                </label>
              </li>
            )
          })}
        </ol>
        {stops.length > 0 && (
          <div className="sticky bottom-0 flex gap-2 border-t border-line bg-white p-3">
            {next ? (
              <a className="btn btn-primary !min-h-[56px] flex-1" target="_blank" rel="noreferrer"
                href={`https://www.google.com/maps/dir/?api=1&destination=${next.lat},${next.lng}&travelmode=driving`}>
                <Navigation size={20} />{t.next}
              </a>
            ) : <p className="flex flex-1 items-center justify-center gap-2 font-extrabold"><Check />{t.finished}</p>}
            <button className="btn" aria-label={t.reset} onClick={() => setDone(Object.fromEntries(Object.entries(done).filter(([id]) => !stops.some(s => s.id === id))))}><RotateCcw size={20} /></button>
          </div>
        )}
      </section>
      <MapView stops={stops} loop={loop} nextId={next?.id} done={done} fitKey={zone.id} />
    </main>
  )
}