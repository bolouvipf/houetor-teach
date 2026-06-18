import type { NextApiRequest, NextApiResponse } from 'next'
import { AccessToken } from 'livekit-server-sdk'
import { rateLimit } from '../../../lib/rate-limit'
import { authenticateRequest } from '../../../lib/supabase/api-auth'
interface TokenResponse { token: string }
interface ErrorResponse { error: string }
export default async function handler(req: NextApiRequest, res: NextApiResponse<TokenResponse | ErrorResponse>) {
if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
const origin = req.headers['origin'] ?? req.headers['referer'] ?? ''
if (origin && !origin.includes(req.headers.host ?? '')) return res.status(403).json({ error: 'Requête cross-origin rejetée' })
const ip = req.headers['x-forwarded-for'] as string | undefined ?? req.socket.remoteAddress ?? 'unknown'
if (!rateLimit('token-' + ip, res)) return
const auth = await authenticateRequest(req)
if (!auth) return res.status(401).json({ error: 'Authentification requise' })
const { roomId, participantIdentity } = req.body
if (!roomId || typeof roomId !== 'string') return res.status(400).json({ error: 'roomId is required' })
if (!participantIdentity || typeof participantIdentity !== 'string') return res.status(400).json({ error: 'participantIdentity is required' })
if (participantIdentity !== auth.user.id && participantIdentity !== 'admin-' + auth.user.id) {
  return res.status(403).json({ error: 'Identité non autorisée' })
}
const apiKey = process.env.LIVEKIT_API_KEY
const apiSecret = process.env.LIVEKIT_API_SECRET
if (!apiKey || !apiSecret) return res.status(500).json({ error: 'LiveKit credentials not configured' })
try {
const isStudent = auth.role === 'student'
const token = new AccessToken(apiKey, apiSecret, { identity: participantIdentity, ttl: '2h' })
token.addGrant({
  roomJoin: true,
  room: roomId,
  canPublish: !isStudent,
  canSubscribe: true,
  canPublishData: !isStudent,
})
const jwt = await token.toJwt()
return res.status(200).json({ token: jwt })
} catch (err: unknown) {
const message = err instanceof Error ? err.message : 'Token generation failed'
return res.status(500).json({ error: message })
}
}