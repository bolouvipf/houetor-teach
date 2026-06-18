import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'
import { rateLimit } from '../../../lib/rate-limit'

interface HeartbeatResponse { success: boolean }
interface ErrorResponse { error: string }

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<HeartbeatResponse | ErrorResponse>
) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const ip = req.headers['x-forwarded-for'] as string | undefined ?? req.socket.remoteAddress ?? 'unknown'
  if (!rateLimit('hb-' + ip, res)) return

  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: 'Non autorisé' })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  )

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return res.status(401).json({ error: 'Token invalide' })

  const { participantId } = req.body
  if (!participantId) return res.status(400).json({ error: 'participantId requis' })

  const { error } = await supabase
    .from('participants')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', participantId)
    .eq('user_id', user.id)

  if (error) return res.status(500).json({ error: error.message })

  return res.status(200).json({ success: true })
}
