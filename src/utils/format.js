/** Format Naira amounts from API (string or number). */
export function formatPrice(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '0'
  return n.toLocaleString('en-NG', { maximumFractionDigits: 0 })
}

/** Resolve relative media paths from Django. */
export function resolveMediaUrl(path) {
  if (!path) return null
  if (String(path).startsWith('http')) return path
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
  const origin = base.replace(/\/api\/?$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${origin}${normalized}`
}

export function hostelImage(hostel) {
  return resolveMediaUrl(hostel?.image_url || hostel?.image)
}
