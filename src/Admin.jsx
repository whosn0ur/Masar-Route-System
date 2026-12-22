import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import MapView from './MapView'

const PASS = import.meta.env.VITE_ADMIN_PASSCODE
const uid = () => Date.now().toString(36)
const WORDS = {
  en: { pass: 'Admin passcode', open: 'Sign in', wrong: 'Wrong passcode. Try again.', unset: 'Admin is locked. Set VITE_ADMIN_PASSCODE and redeploy.' },
  ar: { pass: 'رمز الإدارة', open: 'دخول', wrong: 'الرمز غير صحيح. حاول مرة أخرى.', unset: 'الإدارة مقفلة. أضف VITE_ADMIN_PASSCODE وأعد النشر.' }
}

export default function Admin(props) {
  const w = WORDS[props.lang]
  const [ok, setOk] = useState(false)
  const [value, setValue] = useState('')
  const [bad, setBad] = useState(false)
  if (ok) return <Editor {...props} />
  return (
    <main className="card mx-auto mt-16 w-[90%] max-w-sm p-6">
      {!PASS ? <p>{w.unset}</p> : (
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); value === PASS ? setOk(true) : setBad(true) }}>
          <label className="block font-semibold">{w.pass}
            <input type="password" dir="ltr" className="field" value={value} onChange={e => setValue(e.target.value)} />
          </label>
          {bad && <p role="alert" className="text-signal">{w.wrong}</p>}
          <button className="btn btn-primary w-full">{w.open}</button>
        </form>
      )}
    </main>
  )
}

function Editor({ zones, setZones, t, lang }) {
  const [id, setId] = useState(zones[0]?.id)
  const [open, setOpen] = useState(null)
  const zone = zones.find(z => z.id === id) || zones[0]
  const patch = data => setZones(zones.map(z => z.id === zone.id ? { ...z, ...data } : z))
  const edit = (sid, data) => patch({ stops: zone.stops.map(s => s.id === sid ? { ...s, ...data } : s) })
  const add = ({ lat, lng }) => {
    const sid = uid()
    patch({ stops: [...zone.stops, { id: sid, en: 'New stop', ar: 'محطة جديدة', lat: +lat.toFixed(5), lng: +lng.toFixed(5) }] })
    setOpen(sid)
  }
  const move = (i, d) => {
    const stops = [...zone.stops]
    ;[stops[i], stops[i + d]] = [stops[i + d], stops[i]]
    patch({ stops })
  }
  const addZone = () => {
    const nid = uid()
    setZones([...zones, { id: nid, en: 'New zone', ar: 'منطقة جديدة', stops: [] }])
    setId(nid)
  }
  const text = (label, value, save, dir) => (
    <label className="block text-sm font-semibold">{label}
      <input className="field" dir={dir} value={value} onChange={e => save(e.target.value)} />
    </label>
  )
  const coord = (s, key, limit) => (
    <label className="block text-sm font-semibold">{t[key]}
      <input key={`${s.id}-${s[key]}`} type="number" step="any" dir="ltr" className="field" defaultValue={s[key]}
        onBlur={e => {
          const v = parseFloat(e.target.value)
          if (Math.abs(v) <= limit) edit(s.id, { [key]: v })
          else e.target.value = s[key]
        }} />
    </label>
  )

  if (!zone) return <button className="btn btn-primary m-4" onClick={addZone}><Plus />{t.addZone}</button>

  return (
    <main className="shell">
      <section className="panel">
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-end gap-2">
            <select className="field" value={zone.id} onChange={e => setId(e.target.value)}>
              {zones.map(z => <option key={z.id} value={z.id}>{z[lang]}</option>)}
            </select>
            <button className="btn" aria-label={t.addZone} onClick={addZone}><Plus size={20} /></button>
            <button className="btn text-signal" aria-label={t.delZone} onClick={() => confirm(t.sure) && setZones(zones.filter(z => z.id !== zone.id))}><Trash2 size={20} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {text(t.nameEn, zone.en, en => patch({ en }), 'ltr')}
            {text(t.nameAr, zone.ar, ar => patch({ ar }), 'rtl')}
          </div>
          <p className="text-sm text-slate-600">{t.note}</p>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {zone.stops.map((s, i) => (
            <li key={s.id} className="border-b border-line px-4 py-2">
              <div className="flex items-center gap-2">
                <button className="min-h-[44px] flex-1 text-start font-semibold" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? null : s.id)}>{i + 1}. {s[lang]}</button>
                <button className="btn !px-3" aria-label={t.up} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
                <button className="btn !px-3" aria-label={t.down} disabled={i === zone.stops.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
              </div>
              {open === s.id && (
                <div className="grid grid-cols-2 gap-2 py-2">
                  {text(t.nameEn, s.en, en => edit(s.id, { en }), 'ltr')}
                  {text(t.nameAr, s.ar, ar => edit(s.id, { ar }), 'rtl')}
                  {coord(s, 'lat', 90)}
                  {coord(s, 'lng', 180)}
                  <button className="btn col-span-2 text-signal" onClick={() => patch({ stops: zone.stops.filter(x => x.id !== s.id) })}><Trash2 size={18} />{t.del}</button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <p className="border-t border-line p-4 text-sm font-semibold">{t.tap}</p>
      </section>
      <MapView stops={zone.stops} nextId={open} fitKey={zone.id} onPick={add} />
    </main>
  )
}