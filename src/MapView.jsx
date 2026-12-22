import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { smooth } from './route'

const icon = (n, color, active) => L.divIcon({
  className: 'pin', iconSize: [44, 44], iconAnchor: [22, 22],
  html: `<svg width="44" height="44" viewBox="0 0 44 44">
    ${active ? '<circle class="pulse" cx="22" cy="22" r="20" fill="#D97706"/>' : ''}
    <circle cx="22" cy="22" r="14" fill="${color}" stroke="#fff" stroke-width="3"/>
    <text x="22" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${n}</text></svg>`
})

export default function MapView({ stops, loop, nextId, done = {}, fitKey, onPick }) {
  const el = useRef(), map = useRef(), layer = useRef(), pick = useRef()
  pick.current = onPick

  useEffect(() => {
    map.current = L.map(el.current).setView([30.05, 31.35], 11)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map.current)
    layer.current = L.layerGroup().addTo(map.current)
    map.current.on('click', e => pick.current?.(e.latlng))
    const watch = new ResizeObserver(() => map.current.invalidateSize())
    watch.observe(el.current)
    return () => { watch.disconnect(); map.current.remove() }
  }, [])

  useEffect(() => {
    layer.current.clearLayers()
    const line = smooth(stops, loop)
    if (line.length) {
      L.polyline(line, { color: '#D97706', weight: 6 }).addTo(layer.current)
      L.polyline(line, { color: '#fff', weight: 2, dashArray: '6 18', className: 'flow' }).addTo(layer.current)
    }
    stops.forEach((s, i) => {
      const active = s.id === nextId
      L.marker([s.lat, s.lng], { icon: icon(i + 1, active ? '#D97706' : done[s.id] ? '#6B7280' : '#1E3A5F', active), title: s.en }).addTo(layer.current)
    })
  }, [stops, loop, nextId, done])

  useEffect(() => {
    if (stops.length) map.current.fitBounds(stops.map(s => [s.lat, s.lng]), { padding: [40, 40], maxZoom: 15, animate: false })
  }, [fitKey])

  return <div ref={el} dir="ltr" className="mapbox relative z-0" />
}