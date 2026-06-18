import type { NextApiRequest, NextApiResponse } from 'next'
import { AccessToken } from 'livekit-server-sdk'
import { rateLimit } from '../../../lib/rate-limit'
interface TokenResponse { token: string }
interface ErrorResponse { error: string }
export default async function handler(req: NextApiRequest, res: NextApiResponse<TokenResponse | ErrorResponse>) {
if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
const ip = req.headers['x-forwarded-for'] as string | undefined ?? req.socket.remoteAddress ?? 'unknown'
if (!rateLimit('token-' + ip, res)) return
const { roomId, participantIdentity } = req.body
if (!roomId || typeof roomId !== 'string') return res.status(400).json({ error: 'roomId is required' })
if (!participantIdentity || typeof participantIdentity !== 'string') return res.status(400).json({ error: 'participantIdentity is required' })
const apiKey = process.env.LIVEKIT_API_KEY
const apiSecret = process.env.LIVEKIT_API_SECRET
if (!apiKey || !apiSecret) return res.status(500).json({ error: 'LiveKit credentials not configured' })
try {
const token = new AccessToken(apiKey, apiSecret, { identity: participantIdentity, ttl: '2h' })
token.addGrant({ roomJoin: true, room: roomId, canPublish: true, canSubscribe: true, canPublishData: true })
const jwt = await token.toJwt()
return res.status(200).json({ token: jwt })
} catch (err: unknown) {
const message = err instanceof Error ? err.message : 'Token generation failed'
return res.status(500).json({ error: message })
}
}