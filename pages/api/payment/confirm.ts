import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée' })

  const origin = req.headers.origin
  if (origin && !origin.includes(req.headers.host ?? '')) return res.status(403).json({ error: 'Requête cross-origin rejetée' })

  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ error: 'Non authentifié' })

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(authHeader.slice(7))
  if (authError || !user) return res.status(401).json({ error: 'Token invalide' })

  const { data: profile } = await supabaseAdmin.from('profiles').select('role').eq('id', user.id).single()
  if (!profile || profile.role === 'student') return res.status(403).json({ error: 'Seuls les administrateurs peuvent débloquer une session' })

  const { sessionId, method, phone } = req.body
  if (!sessionId || !method || !phone) return res.status(400).json({ error: 'Paramètres manquants' })

  const { data: sessionData } = await supabaseAdmin.from('sessions').select('paid, created_by, admin_ids').eq('id', sessionId).single()
  if (!sessionData) return res.status(404).json({ error: 'Session introuvable' })
  if (sessionData.paid) return res.status(400).json({ error: 'Session déjà débloquée' })

  if (sessionData.created_by !== user.id && !(sessionData.admin_ids as string[]).includes(user.id)) {
    return res.status(403).json({ error: 'Vous n\'êtes pas administrateur de cette session' })
  }

  const { error: updateError } = await supabaseAdmin.from('sessions').update({ paid: true }).eq('id', sessionId)
  if (updateError) return res.status(500).json({ error: 'Erreur lors du déblocage' })

  return res.status(200).json({ success: true })
}
