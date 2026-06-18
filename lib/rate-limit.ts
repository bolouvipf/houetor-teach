import type { NextApiResponse } from 'next'

const requests = new Map<string, { count: number; resetAt: number }>()

const WINDOW_MS = 60_000
const MAX_REQUESTS = 20

export function rateLimit(key: string, res: NextApiResponse): boolean {
  const now = Date.now()
  const entry = requests.get(key)

  if (!entry || now > entry.resetAt) {
    requests.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return true
  }

  entry.count++
  if (entry.count > MAX_REQUESTS) {
    res.status(429).json({ error: 'Trop de requêtes. Réessayez plus tard.' })
    return false
  }

  return true
}
