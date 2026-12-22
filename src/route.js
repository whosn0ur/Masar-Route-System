export function km(a, b) {
  const r = Math.PI / 180
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r)
  return Math.hypot(x, (b.lat - a.lat) * r) * 6371
}

const length = s => s.reduce((t, p, i) => t + km(p, s[(i + 1) % s.length]), 0)

// Nearest neighbour from the first stop, then 2-opt to remove crossings.
export function optimise(stops) {
  if (stops.length < 3) return stops
  const left = stops.slice(1)
  let path = [stops[0]]
  while (left.length) {
    const last = path[path.length - 1]
    let best = 0
    left.forEach((s, i) => { if (km(last, s) < km(last, left[best])) best = i })
    path.push(...left.splice(best, 1))
  }
  let better = true
  while (better) {
    better = false
    for (let i = 1; i < path.length - 1; i++)
      for (let j = i + 1; j < path.length; j++) {
        const next = [...path.slice(0, i), ...path.slice(i, j + 1).reverse(), ...path.slice(j + 1)]
        if (length(next) < length(path) - 0.001) { path = next; better = true }
      }
  }
  return path
}

// Catmull-Rom curve through every stop.
export function smooth(stops, loop) {
  const n = stops.length
  if (n < 2) return []
  const at = i => stops[loop ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]
  const out = []
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let t = 0; t <= 1; t += 0.05) {
      out.push(['lat', 'lng'].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)))
    }
  }
  out.push([at(loop ? 0 : n - 1).lat, at(loop ? 0 : n - 1).lng])
  return out
}