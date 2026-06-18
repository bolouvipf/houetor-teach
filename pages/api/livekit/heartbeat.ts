import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'
import { rateLimit } from '../../../lib/rate-limit'
import { authenticateRequest } from '../../../lib/supabase/api-auth'

interface HeartbeatResponse { success: boolean }
interface ErrorResponse { error: string }

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<HeartbeatResponse | ErrorResponse>
) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const origin = req.headers['origin'] ?? req.headers['referer'] ?? ''
  if (origin && !origin.includes(req.headers.host ?? '')) return res.status(403).json({ error: 'Requête cross-origin rejetée' })
  const ip = req.headers['x-forwarded-for'] as string | undefined ?? req.socket.remoteAddress ?? 'unknown'
  if (!rateLimit('hb-' + ip, res)) return

  const auth = await authenticateRequest(req)
  if (!auth) return res.status(401).json({ error: 'Authentification requise' })

  const { participantId } = req.body
  if (!participantId) return res.status(400).json({ error: 'participantId requis' })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { error } = await supabase
    .from('participants')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', participantId)
    .eq('user_id', auth.user.id)

  if (error) return res.status(500).json({ error: error.message })

  return res.status(200).json({ success: true })
}
