// pages/join/[sessionId].tsx
// H.Teach — Join VOID NEON

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../../lib/supabase/client'
import { UserRole } from '../../types/interfaces'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

export default function JoinPage() {
  const router = useRouter()
  const { sessionId } = router.query
  const [status, setStatus] = useState<'loading' | 'joining' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [sessionTitle, setSessionTitle] = useState('')

  useEffect(() => {
    if (!sessionId) return
    checkAndJoin()
  }, [sessionId])

  const checkAndJoin = async () => {
    setStatus('loading')
    const { data: { session: authSession } } = await supabase.auth.getSession()
    if (!authSession) { router.push('/auth/login?redirect=/join/' + sessionId); return }

    const { data: sessionData, error: sessionError } = await supabase
      .from('sessions').select('*').eq('id', sessionId).single()
    if (sessionError || !sessionData) { setErrorMsg('Session introuvable.'); setStatus('error'); return }
    if (sessionData.status !== 'active') { setErrorMsg('Cette session est terminée.'); setStatus('error'); return }

    setSessionTitle(sessionData.title)
    setStatus('joining')

    const { data: existing } = await supabase
      .from('participants').select('id').eq('session_id', sessionId).eq('user_id', authSession.user.id).single()

    if (!existing) {
      const { count } = await supabase
        .from('participants').select('*', { count: 'exact', head: true })
        .eq('session_id', sessionId).neq('user_id', authSession.user.id)

      if (count !== null && count >= sessionData.max_students) {
        setErrorMsg("Session complète."); setStatus('error'); return
      }
      if (count !== null && count >= 3 && !sessionData.paid) {
        setErrorMsg("Limite gratuite atteinte (3 élèves). Demande à l'enseignant de débloquer (300 FCFA)."); setStatus('error'); return
      }

      const { error: insertError } = await supabase.from('participants').insert({
        session_id: sessionId, user_id: authSession.user.id, role: UserRole.STUDENT,
        hand_raised: false, screen_active: false, webcam_active: false,
      })
      if (insertError) { setErrorMsg('Impossible de rejoindre.'); setStatus('error'); return }
    }

    router.push('/student/view?sessionId=' + sessionId)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#020205' }}>
      <div className="void-grid" />
      <div className="text-center">
        <div className="mb-8">
          <HouetorTeachLogo size="lg" showText />
        </div>

        {status === 'loading' && (
          <div>
            <div className="void-loader mx-auto mb-4" />
            <p className="text-sm void-text-muted uppercase tracking-tighter">Vérification de la session…</p>
          </div>
        )}

        {status === 'joining' && (
          <div>
            <div className="void-loader mx-auto mb-4" />
            <p className="text-sm void-ink font-black uppercase mb-1">{sessionTitle}</p>
            <p className="text-sm void-text-muted">Connexion à la session…</p>
          </div>
        )}

        {status === 'error' && (
          <div>
            <div className="rounded-lg px-6 py-4 mb-6 border border-red-500/30 bg-red-500/10">
              <p className="text-sm text-red-400">{errorMsg}</p>
            </div>
            <button onClick={() => router.push('/')} className="void-btn-ghost text-sm px-6 py-2.5">
              Retour à l’accueil
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
