import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'
import { RoomServiceClient } from 'livekit-server-sdk'
import { rateLimit } from '../../../lib/rate-limit'
import { authenticateRequest } from '../../../lib/supabase/api-auth'

interface MuteResponse { success: boolean }
interface ErrorResponse { error: string }

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<MuteResponse | ErrorResponse>
) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const origin = req.headers['origin'] ?? req.headers['referer'] ?? ''
  if (origin && !origin.includes(req.headers.host ?? '')) return res.status(403).json({ error: 'Requête cross-origin rejetée' })
  const ip = req.headers['x-forwarded-for'] as string | undefined ?? req.socket.remoteAddress ?? 'unknown'
  if (!rateLimit('mute-' + ip, res)) return

  const auth = await authenticateRequest(req)
  if (!auth) return res.status(401).json({ error: 'Authentification requise' })
  if (auth.role === 'student') return res.status(403).json({ error: 'Seuls les administrateurs peuvent couper une webcam' })

  const { roomId, participantIdentity, muted } = req.body
  if (!roomId || !participantIdentity) return res.status(400).json({ error: 'roomId and participantIdentity are required' })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data: session } = await supabase
    .from('sessions')
    .select('created_by, admin_ids')
    .eq('id', roomId)
    .single()

  if (!session) return res.status(404).json({ error: 'Session introuvable' })
  const isAdmin = session.created_by === auth.user.id
    || (session.admin_ids as string[]).includes(auth.user.id)
  if (!isAdmin) return res.status(403).json({ error: 'Vous n\'êtes pas administrateur de cette session' })

  const apiKey = process.env.LIVEKIT_API_KEY
  const apiSecret = process.env.LIVEKIT_API_SECRET
  const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL

  if (!apiKey || !apiSecret || !livekitUrl) return res.status(500).json({ error: 'LiveKit credentials not configured' })

  try {
    const svc = new RoomServiceClient(livekitUrl, apiKey, apiSecret)
    const participants = await svc.listParticipants(roomId)
    const target = participants.find(p => p.identity === participantIdentity)
    if (!target) return res.status(404).json({ error: 'Participant not found' })

    for (const track of target.tracks) {
      if (track.type === 0) { // type 0 = VIDEO
        await svc.mutePublishedTrack(roomId, participantIdentity, track.sid, muted)
      }
    }

    return res.status(200).json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Mute failed'
    return res.status(500).json({ error: message })
  }
}
